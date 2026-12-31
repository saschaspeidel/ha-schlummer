/**
 * What the card and the page have in common: the live view of one child and its actions.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-31
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { LitElement } from "lit";
import { property, query, state } from "lit/decorators.js";

import type { RunAction } from "./entry-dialog";
import type { Download, ExportDialog } from "./export-dialog";
import type { ImportDialog, SendFile } from "./import-dialog";
import { type Translate, createTranslate } from "./localize";
import type { MeasurementDialog } from "./measurement-dialog";
import type { SleepDialog } from "./sleep-dialog";
import { Clock, MINUTE } from "./time";
import type {
  GrowthCurves,
  HomeAssistant,
  ImportResult,
  LiveView,
  Measurement,
  SleepPhase,
  ViewEvent,
} from "./types";

export const DOMAIN = "schlummer";

/** The durations are calculated again this often, in milliseconds. */
const TICK = 10_000;
/** Time until the next attempt if Schlummer does not answer, in milliseconds. */
const RETRY = 5_000;

/** Returns the devices of all children. */
export function findChildren(hass: HomeAssistant): string[] {
  const devices = Object.values(hass.entities).map((entity) =>
    entity?.platform === DOMAIN ? entity.device_id : undefined,
  );
  return [...new Set(devices.filter((device) => device !== undefined))];
}

/** Returns the current day of the server. */
export function todayOf(view: LiveView): string {
  return view.days.at(-1)?.day ?? view.now.slice(0, 10);
}

/** Loads the dialogs and the chart, which a compact card never needs. */
const loadDetails = (): Promise<unknown> => import("./details");

export abstract class ChildElement extends LitElement {
  @state() protected view?: ViewEvent;
  @state() protected error: string | null = null;
  /** The chosen caregiver for the next sleep. Undefined means preselected. */
  @state() protected chosenCaregiver?: string | null;
  @state() protected openDay: string | null = null;
  @state() protected editedId: string | null = null;
  @state() protected editedMeasurement: string | null = null;
  @state() protected curves: GrowthCurves | null = null;
  @state() protected now = Date.now();
  @property({ type: Boolean, reflect: true }) dark = false;

  @query("schlummer-sleep-dialog") private dialog!: SleepDialog;
  @query("schlummer-measurement-dialog") private measurementDialog!: MeasurementDialog;
  @query("schlummer-export-dialog") private exportDialog!: ExportDialog;
  @query("schlummer-import-dialog") private importDialog!: ImportDialog;

  protected hassObject?: HomeAssistant;
  protected t: Translate = createTranslate("en");
  protected clock?: Clock;
  /** How far the clock of this device is behind the one of the server. */
  private clockOffset = 0;
  private busy = false;
  /** The day the lines of the percentiles were requested for. */
  private curvesDay: string | null = null;
  private timer?: number;
  private retryTimer?: number;
  private unsubscribe?: () => Promise<void>;
  /** Raised with every new subscription, so late answers of old ones are ignored. */
  private subscription = 0;

  // --- What the card and the page decide --------------------------------------

  /** The device of the child. */
  protected abstract get childDevice(): string | undefined;

  /** Returns if the chart is visible, so its lines are needed. */
  protected abstract get showsGrowth(): boolean;

  /** Returns if anything is visible that needs the dialogs or the chart. */
  protected abstract get needsDetails(): boolean;

  /** Starts over with another child. */
  protected changeChild(): void {
    this.view = undefined;
    this.curves = null;
    this.chosenCaregiver = undefined;
    this.openDay = null;
    this.error = null;
    this.subscribe();
  }

  /** Called with every change of any entity, so it only reacts to what matters. */
  set hass(hass: HomeAssistant) {
    const old = this.hassObject;
    this.hassObject = hass;
    this.dark = hass.themes.darkMode;
    if (hass.locale !== old?.locale || hass.config.time_zone !== old.config.time_zone) {
      this.clock = new Clock(hass);
      this.requestUpdate();
    }
    if (hass.language !== old?.language) {
      this.t = createTranslate(hass.language);
      void hass.loadBackendTranslation("exceptions", DOMAIN);
      this.requestUpdate();
    }
    if (hass.connection !== old?.connection) {
      old?.connection.removeEventListener("ready", this.subscribe);
      if (this.isConnected) hass.connection.addEventListener("ready", this.subscribe);
      this.subscribe();
    }
    this.hassChanged?.(hass);
  }

  /** Called after every change of any entity. Only the page needs it. */
  protected hassChanged?(hass: HomeAssistant): void;

  // --- Connection -------------------------------------------------------------

  override connectedCallback(): void {
    super.connectedCallback();
    this.hassObject?.connection.addEventListener("ready", this.subscribe);
    this.timer = window.setInterval(this.tick, TICK);
    document.addEventListener("visibilitychange", this.tick);
    this.tick();
    this.subscribe();
    // In advance, so a dialog opens without a delay. The next tap tries it again.
    if (this.needsDetails) loadDetails().catch(() => undefined);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.hassObject?.connection.removeEventListener("ready", this.subscribe);
    window.clearInterval(this.timer);
    document.removeEventListener("visibilitychange", this.tick);
    this.stopSubscription();
  }

  private readonly tick = (): void => {
    if (!document.hidden) this.now = Date.now() + this.clockOffset;
  };

  private stopSubscription(): void {
    this.subscription += 1;
    window.clearTimeout(this.retryTimer);
    // Fails if the connection was lost, then there is nothing left to stop
    this.unsubscribe?.().catch(() => undefined);
    this.unsubscribe = undefined;
  }

  /**
   * Subscribes to the live view.
   *
   * The card does this again after every reconnect. The library would do it too,
   * but gives up if Schlummer is not ready yet while Home Assistant starts.
   */
  protected readonly subscribe = (): void => {
    this.stopSubscription();
    this.curvesDay = null;
    const deviceId = this.childDevice;
    if (!this.isConnected || !this.hassObject || !deviceId) return;
    const subscription = this.subscription;
    const isCurrent = (): boolean => subscription === this.subscription;
    this.hassObject.connection
      .subscribeMessage<ViewEvent>(
        (view) => {
          if (isCurrent()) this.receive(view);
        },
        { type: "schlummer/subscribe", device_id: deviceId },
        { resubscribe: false },
      )
      .then((unsubscribe) => {
        if (isCurrent()) this.unsubscribe = unsubscribe;
        else unsubscribe().catch(() => undefined);
      })
      .catch(() => {
        if (!isCurrent()) return;
        this.view ??= { available: false };
        this.retryTimer = window.setTimeout(this.subscribe, RETRY);
      });
  };

  protected receive(view: ViewEvent): void {
    if (view.available) {
      this.clockOffset = Date.parse(view.now) - Date.now();
      this.now = Date.parse(view.now);
      // The choice was for what has just started
      if (view.current || view.settling) this.chosenCaregiver = undefined;
      void this.loadCurves(view);
    } else {
      // Afterwards, the settings can be different
      this.curvesDay = null;
    }
    this.view = view;
  }

  /** Requests the lines of the percentiles, once a day and after a reload. */
  private async loadCurves(view: LiveView): Promise<void> {
    if (!view.percentiles) this.curves = null;
    const { subscription } = this;
    const today = todayOf(view);
    const isNeeded = view.percentiles && view.measurements.length > 0 && this.showsGrowth;
    if (!isNeeded || this.curvesDay === today) return;
    this.curvesDay = today;
    try {
      const curves = await this.hassObject?.connection.sendMessagePromise<GrowthCurves>({
        type: "schlummer/growth_curves",
        device_id: this.childDevice,
      });
      if (subscription === this.subscription) this.curves = curves ?? null;
    } catch {
      // The next view, a minute later at most, tries it again
      if (subscription === this.subscription) this.curvesDay = null;
    }
  }

  // --- Actions ----------------------------------------------------------------

  /** Returns the text of the integration for the reason of a failure. */
  protected readonly reason = (key: string | null | undefined): string => {
    const text = key && this.hassObject?.localize(`component.${DOMAIN}.exceptions.${key}.message`);
    return text || this.t("failed");
  };

  protected readonly run: RunAction = async (action, data) => {
    const hass = this.hassObject;
    try {
      await hass?.callService(
        DOMAIN,
        action,
        { device_id: this.childDevice, ...data },
        undefined,
        false,
      );
      return null;
    } catch (error) {
      return this.reason((error as { translation_key?: string }).translation_key);
    }
  };

  /** Runs an action of a button. Further taps are ignored until it is done. */
  protected async tap(action: string, data: Record<string, unknown> = {}): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.error = null;
    this.error = await this.run(action, data);
    this.busy = false;
  }

  /** Begins to put the child to bed, or records that it sleeps. */
  protected begin(action: "lay_down" | "start_sleep"): void {
    // Without a choice, the server takes who put the child to bed, or the user
    const caregiver = this.chosenCaregiver;
    void this.tap(action, caregiver === undefined ? {} : { caregiver });
  }

  protected setDuration(phase: SleepPhase, id: string, minutes: number): void {
    void this.tap("update_sleep", {
      sleep_id: phase.id,
      revision: phase.revision,
      interruptions: phase.interruptions.map((item) => ({
        id: item.id,
        at: item.at,
        duration: item.id === id ? minutes : item.duration / MINUTE,
      })),
    });
  }

  protected chooseCaregiver(view: LiveView, id: string | null): void {
    if (view.settling) {
      // Only changes who does it, so every device shows the same
      void this.tap("lay_down", { caregiver: id });
      return;
    }
    if (!view.current) {
      this.chosenCaregiver = id;
      return;
    }
    void this.tap("update_sleep", {
      sleep_id: view.current.id,
      revision: view.current.revision,
      caregiver: id,
    });
  }

  /** Opens a dialog, which has to be loaded first in some cases. */
  private async openDetails(open: () => void): Promise<void> {
    if (!customElements.get("schlummer-sleep-dialog")) {
      try {
        await loadDetails();
        await this.updateComplete;
      } catch {
        this.error = this.t("failed");
        return;
      }
    }
    open();
  }

  protected openDialog(phase: SleepPhase | null): void {
    this.editedId = phase?.id ?? null;
    const caregiver = this.view?.available ? this.view.preselected_caregiver : null;
    void this.openDetails(() => {
      void this.dialog.open(phase, this.now, caregiver);
    });
  }

  protected readonly editMeasurement = (measurement: Measurement | null): void => {
    this.editedMeasurement = measurement?.id ?? null;
    void this.openDetails(() => {
      void this.measurementDialog.open(measurement);
    });
  };

  protected openExport(view: LiveView): void {
    void this.openDetails(() => {
      this.exportDialog.open(todayOf(view));
    });
  }

  protected openImport(): void {
    void this.openDetails(() => {
      this.importDialog.open();
    });
  }

  /** Downloads the export with a link that is only valid for a few seconds. */
  protected readonly download: Download = async (first, last) => {
    try {
      const path = `/api/schlummer/export/${this.childDevice}?first=${first}&last=${last}`;
      const signed = await this.hassObject?.connection.sendMessagePromise<{ path: string }>({
        type: "auth/sign_path",
        path,
        expires: 30,
      });
      if (!signed) return false;
      const link = document.createElement("a");
      link.href = signed.path;
      // The server suggests the name of the file
      link.download = "";
      document.body.append(link);
      link.click();
      link.remove();
      return true;
    } catch {
      return false;
    }
  };

  protected readonly sendFile: SendFile = async (file, preview) => {
    try {
      const path = `/api/schlummer/import/${this.childDevice}${preview ? "?preview=1" : ""}`;
      const response = await this.hassObject?.fetchWithAuth(path, { method: "POST", body: file });
      if (!response) return this.reason(null);
      if (response.ok) return (await response.json()) as ImportResult;
      return this.reason(((await response.json()) as { key?: string }).key);
    } catch {
      return this.reason(null);
    }
  };
}
