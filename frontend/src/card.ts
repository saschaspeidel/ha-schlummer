/**
 * The Schlummer card: one child, its current state, the next sleep and the last week.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { LitElement, css, html, nothing, svg } from "lit";
import { property, query, state } from "lit/decorators.js";

import type { RunAction } from "./entry-dialog";
import "./export-dialog";
import type { Download, ExportDialog } from "./export-dialog";
import { ageOn } from "./growth";
import "./growth-section";
import "./import-dialog";
import type { ImportDialog, SendFile } from "./import-dialog";
import { type TextKey, type Translate, createTranslate } from "./localize";
import "./measurement-dialog";
import type { MeasurementDialog } from "./measurement-dialog";
import { type Segment, netSeconds, segmentsOfDay } from "./sleep";
import "./sleep-dialog";
import type { SleepDialog } from "./sleep-dialog";
import { sharedStyles } from "./styles";
import { Clock, MINUTE, formatDuration, formatShort } from "./time";
import type {
  CardConfig,
  DaySummary,
  GrowthCurves,
  HomeAssistant,
  ImportResult,
  LiveView,
  Measurement,
  SleepPhase,
  Sound,
  Suggestion,
  WakeForecast,
  ViewEvent,
} from "./types";

const CARD_TAG = "schlummer-card";
/** Share of a day that a bar in the timeline has at least, about two pixels on a phone. */
const SHORTEST_BAR = 0.01;
const DOMAIN = "schlummer";
const DOCUMENTATION = "https://github.com/saschaspeidel/ha-schlummer";

/** The durations are calculated again this often, in milliseconds. */
const TICK = 10_000;
/** Time until the next attempt if Schlummer does not answer, in milliseconds. */
const RETRY = 5_000;
/** A smaller change of the forecast is not worth mentioning, in milliseconds. */
const FORECAST_TOLERANCE = 5 * 60_000;
/** Durations of an interruption that need a single tap, in minutes. */
const QUICK_MINUTES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
/** Durations of the sound that need a single tap, in minutes. */
const SOUND_MINUTES = [15, 30, 60, 90];

/** Sections that can be hidden, with their label in the editor. */
const SECTIONS = {
  show_age: "configAge",
  show_actions: "configActions",
  show_caregiver: "configCaregiver",
  show_sound: "configSound",
  show_suggestion: "configSuggestion",
  show_today: "configToday",
  show_history: "configHistory",
  show_growth: "configGrowth",
  show_export: "configExport",
} as const satisfies Partial<Record<keyof CardConfig, TextKey>>;

/** Returns the devices of all children. */
function findChildren(hass: HomeAssistant): string[] {
  const devices = Object.values(hass.entities).map((entity) =>
    entity?.platform === DOMAIN ? entity.device_id : undefined,
  );
  return [...new Set(devices.filter((device) => device !== undefined))];
}

/** Returns the current day of the server. */
function todayOf(view: LiveView): string {
  return view.days.at(-1)?.day ?? view.now.slice(0, 10);
}

export class SchlummerCard extends LitElement {
  @state() private config?: CardConfig;
  @state() private view?: ViewEvent;
  @state() private error: string | null = null;
  /** The chosen caregiver for the next sleep. Undefined means preselected. */
  @state() private chosenCaregiver?: string | null;
  @state() private openDay: string | null = null;
  @state() private editedId: string | null = null;
  @state() private editedMeasurement: string | null = null;
  @state() private curves: GrowthCurves | null = null;
  @state() private now = Date.now();
  @property({ type: Boolean, reflect: true }) dark = false;

  @query("schlummer-sleep-dialog") private dialog!: SleepDialog;
  @query("schlummer-measurement-dialog") private measurementDialog!: MeasurementDialog;
  @query("schlummer-export-dialog") private exportDialog!: ExportDialog;
  @query("schlummer-import-dialog") private importDialog!: ImportDialog;

  private hassObject?: HomeAssistant;
  private t: Translate = createTranslate("en");
  private clock?: Clock;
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

  // --- Interface to the dashboard ---------------------------------------------

  static getStubConfig(hass: HomeAssistant): Partial<CardConfig> {
    const [child] = findChildren(hass);
    return child ? { device_id: child } : {};
  }

  static getConfigForm() {
    const translate = createTranslate(
      document.querySelector<HTMLElement & { hass?: HomeAssistant }>("home-assistant")?.hass
        ?.language ?? navigator.language,
    );
    const labels: Record<string, TextKey> = {
      device_id: "configChild",
      name: "configName",
      ...SECTIONS,
    };
    return {
      schema: [
        {
          name: "device_id",
          required: true,
          selector: { device: { filter: { integration: DOMAIN } } },
        },
        { name: "name", selector: { text: {} } },
        {
          name: "",
          type: "expandable",
          flatten: true,
          title: translate("configSections"),
          schema: Object.keys(SECTIONS).map((name) => ({
            name,
            default: true,
            selector: { boolean: {} },
          })),
        },
      ],
      computeLabel: (field: { name: string }) => {
        const label = labels[field.name];
        return label && translate(label);
      },
    };
  }

  setConfig(config: CardConfig): void {
    if (config.device_id !== undefined && typeof config.device_id !== "string") {
      throw new Error("device_id must be the ID of a Schlummer device");
    }
    for (const name of Object.keys(SECTIONS) as (keyof typeof SECTIONS)[]) {
      if (config[name] !== undefined && typeof config[name] !== "boolean") {
        throw new Error(`${name} must be true or false`);
      }
    }
    const isOtherChild = config.device_id !== this.config?.device_id;
    this.config = config;
    if (isOtherChild) {
      this.view = undefined;
      this.curves = null;
      this.chosenCaregiver = undefined;
      this.openDay = null;
      this.error = null;
      this.subscribe();
    }
  }

  getCardSize(): number {
    return 4 + (this.shows("show_history") ? 5 : 0) + (this.shows("show_growth") ? 7 : 0);
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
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
  }

  // --- Connection -------------------------------------------------------------

  override connectedCallback(): void {
    super.connectedCallback();
    this.hassObject?.connection.addEventListener("ready", this.subscribe);
    this.timer = window.setInterval(this.tick, TICK);
    document.addEventListener("visibilitychange", this.tick);
    this.tick();
    this.subscribe();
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
  private readonly subscribe = (): void => {
    this.stopSubscription();
    this.curvesDay = null;
    const deviceId = this.config?.device_id;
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

  private receive(view: ViewEvent): void {
    if (view.available) {
      this.clockOffset = Date.parse(view.now) - Date.now();
      this.now = Date.parse(view.now);
      // The choice was for the sleep that has just started
      if (view.current) this.chosenCaregiver = undefined;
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
    const isNeeded = view.percentiles && view.measurements.length > 0 && this.shows("show_growth");
    if (!isNeeded || this.curvesDay === today) return;
    this.curvesDay = today;
    try {
      const curves = await this.hassObject?.connection.sendMessagePromise<GrowthCurves>({
        type: "schlummer/growth_curves",
        device_id: this.config?.device_id,
      });
      if (subscription === this.subscription) this.curves = curves ?? null;
    } catch {
      // The next view, a minute later at most, tries it again
      if (subscription === this.subscription) this.curvesDay = null;
    }
  }

  // --- Actions ----------------------------------------------------------------

  /** Returns the text of the integration for the reason of a failure. */
  private readonly reason = (key: string | null | undefined): string => {
    const text = key && this.hassObject?.localize(`component.${DOMAIN}.exceptions.${key}.message`);
    return text || this.t("failed");
  };

  private readonly run: RunAction = async (action, data) => {
    const hass = this.hassObject;
    try {
      await hass?.callService(
        DOMAIN,
        action,
        { device_id: this.config?.device_id, ...data },
        undefined,
        false,
      );
      return null;
    } catch (error) {
      return this.reason((error as { translation_key?: string }).translation_key);
    }
  };

  /** Runs an action of a button. Further taps are ignored until it is done. */
  private async tap(action: string, data: Record<string, unknown> = {}): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.error = null;
    this.error = await this.run(action, data);
    this.busy = false;
  }

  private startSleep(): void {
    // Without a choice, the server preselects the caregiver
    const caregiver = this.chosenCaregiver;
    void this.tap("start_sleep", caregiver === undefined ? {} : { caregiver });
  }

  private setDuration(phase: SleepPhase, id: string, minutes: number): void {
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

  private chooseCaregiver(view: LiveView, id: string | null): void {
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

  private openDialog(phase: SleepPhase | null): void {
    this.editedId = phase?.id ?? null;
    const caregiver = this.view?.available ? this.view.preselected_caregiver : null;
    void this.dialog.open(phase, this.now, caregiver);
  }

  private readonly editMeasurement = (measurement: Measurement | null): void => {
    this.editedMeasurement = measurement?.id ?? null;
    void this.measurementDialog.open(measurement);
  };

  /** Downloads the export with a link that is only valid for a few seconds. */
  private readonly download: Download = async (first, last) => {
    try {
      const path = `/api/schlummer/export/${this.config?.device_id}?first=${first}&last=${last}`;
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

  private readonly sendFile: SendFile = async (file, preview) => {
    try {
      const path = `/api/schlummer/import/${this.config?.device_id}${preview ? "?preview=1" : ""}`;
      const response = await this.hassObject?.fetchWithAuth(path, { method: "POST", body: file });
      if (!response) return this.reason(null);
      if (response.ok) return (await response.json()) as ImportResult;
      return this.reason(((await response.json()) as { key?: string }).key);
    } catch {
      return this.reason(null);
    }
  };

  // --- Rendering --------------------------------------------------------------

  private shows(section: keyof typeof SECTIONS): boolean {
    return this.config?.[section] !== false;
  }

  protected override render() {
    const { t, view, clock } = this;
    if (!this.config?.device_id) return this.renderMessage(t("selectChild"));
    if (!view || !clock) return this.renderMessage(t("loading"));
    if (!view.available) return this.renderMessage(t("unavailable"));
    return html`
      <ha-card>
        ${view.version === CARD_VERSION ? nothing : this.renderOutdated()}
        ${this.renderState(view, clock)}
        ${this.shows("show_actions") ? this.renderActions(view, clock) : nothing}
        ${
          this.error
            ? html`
                <div class="alert" role="alert">
                  <span>${this.error}</span>
                  <button
                    class="quiet"
                    aria-label=${t("close")}
                    @click=${() => {
                      this.error = null;
                    }}
                  >
                    <ha-icon icon="mdi:close" aria-hidden="true"></ha-icon>
                  </button>
                </div>
              `
            : nothing
        }
        ${this.shows("show_caregiver") ? this.renderCaregivers(view) : nothing}
        ${this.shows("show_sound") && view.sound ? this.renderSound(view.sound) : nothing}
        ${
          this.shows("show_suggestion") && view.suggestion
            ? this.renderSuggestion(view.suggestion, clock)
            : nothing
        }
        ${
          this.shows("show_suggestion") && view.wake_up
            ? this.renderWakeUp(view.wake_up, clock)
            : nothing
        }
        ${this.shows("show_today") ? this.renderToday(view) : nothing}
        ${this.shows("show_history") ? this.renderHistory(view, clock) : nothing}
        ${
          this.shows("show_growth")
            ? html`
                <schlummer-growth
                  .t=${t}
                  .clock=${clock}
                  .view=${view}
                  .today=${todayOf(view)}
                  .curves=${this.curves}
                  .edit=${this.editMeasurement}
                  .dark=${this.dark}
                ></schlummer-growth>
              `
            : nothing
        }
        ${
          this.shows("show_export")
            ? html`
                <div class="files">
                  <button class="quiet" @click=${() => this.exportDialog.open(todayOf(view))}>
                    <ha-icon icon="mdi:download" aria-hidden="true"></ha-icon>${t("export")}
                  </button>
                  <button class="quiet" @click=${() => this.importDialog.open()}>
                    <ha-icon icon="mdi:upload" aria-hidden="true"></ha-icon>${t("import")}
                  </button>
                </div>
              `
            : nothing
        }
      </ha-card>
      <schlummer-sleep-dialog
        .t=${t}
        .clock=${clock}
        .run=${this.run}
        .caregivers=${view.caregivers}
        .interruptionMinutes=${view.interruption_minutes}
        .latest=${view.sleeps.find((phase) => phase.id === this.editedId)}
        .dark=${this.dark}
      ></schlummer-sleep-dialog>
      <schlummer-measurement-dialog
        .t=${t}
        .run=${this.run}
        .birthDate=${view.birth_date}
        .today=${todayOf(view)}
        .latest=${view.measurements.find((item) => item.id === this.editedMeasurement)}
        .dark=${this.dark}
      ></schlummer-measurement-dialog>
      <schlummer-export-dialog
        .t=${t}
        .download=${this.download}
        .dark=${this.dark}
      ></schlummer-export-dialog>
      <schlummer-import-dialog
        .t=${t}
        .send=${this.sendFile}
        .reason=${this.reason}
        .child=${this.config.name || view.name}
        .dark=${this.dark}
      ></schlummer-import-dialog>
    `;
  }

  private renderMessage(text: string) {
    return html`<ha-card><p class="secondary" role="status">${text}</p></ha-card>`;
  }

  private renderOutdated() {
    return html`
      <div class="alert" role="alert">
        <span>${this.t("outdated")}</span>
        <button @click=${() => window.location.reload()}>${this.t("reload")}</button>
      </div>
    `;
  }

  /** Years only from the first birthday on. Weeks and days as long as they matter. */
  private renderAge(view: LiveView, clock: Clock) {
    const age = ageOn(view.birth_date, todayOf(view));
    if (!age) return nothing;
    const { years, months, weeks, days } = age;
    const parts = [
      months > 0 ? clock.count(months, "month") : "",
      weeks > 0 ? clock.count(weeks, "week") : "",
      days < 7 ? clock.count(days, "day") : "",
    ].filter(Boolean);
    return html`
      <p class="secondary age">
        ${years >= 1 ? `${clock.count(years, "year")} · ` : ""}${parts.join(", ")}
      </p>
    `;
  }

  private renderState(view: LiveView, clock: Clock) {
    const { t, now } = this;
    const { current, since } = view;
    const count = current?.interruptions.length ?? 0;
    return html`
      <header>
        <h2>${this.config?.name || view.name}</h2>
        ${this.shows("show_age") ? this.renderAge(view, clock) : nothing}
        <div class="state">
          <ha-icon
            icon=${current ? "mdi:sleep" : "mdi:white-balance-sunny"}
            aria-hidden="true"
          ></ha-icon>
          <span class="name" role="status">${t(current ? "asleep" : "awake")}</span>
          ${
            since
              ? html`<span class="time">${formatDuration((now - Date.parse(since)) / 1000)}</span>`
              : nothing
          }
        </div>
        <p class="secondary">
          ${since ? t("since", { time: clock.time(since) }) : t("noData")}
          ${
            current && count > 0
              ? html`
                  · ${t("net", { duration: formatDuration(netSeconds(current, now)) })} ·
                  ${count === 1 ? t("interruptionCountOne") : t("interruptionCount", { count })}
                `
              : nothing
          }
        </p>
      </header>
    `;
  }

  private renderActions(view: LiveView, clock: Clock) {
    const { t } = this;
    const { current } = view;
    if (!current) {
      return html`
        <button class="big primary" @click=${this.startSleep}>
          <ha-icon icon="mdi:sleep" aria-hidden="true"></ha-icon>${t("sleepStarted")}
        </button>
      `;
    }
    const last = current.interruptions.at(-1);
    return html`
      <div class="pair">
        <button class="big" @click=${() => this.tap("add_interruption")}>
          <ha-icon icon="mdi:bell-sleep-outline" aria-hidden="true"></ha-icon>${t("interruption")}
        </button>
        <button class="big primary" @click=${() => this.tap("end_sleep")}>
          <ha-icon icon="mdi:white-balance-sunny" aria-hidden="true"></ha-icon>${t("sleepEnded")}
        </button>
      </div>
      ${last ? this.renderLastInterruption(current, last.id, clock) : nothing}
    `;
  }

  private renderLastInterruption(phase: SleepPhase, id: string, clock: Clock) {
    const { t } = this;
    const item = phase.interruptions.find((entry) => entry.id === id);
    if (!item) return nothing;
    const minutes = item.duration / MINUTE;
    const choices = [...new Set([...QUICK_MINUTES, minutes])].sort((a, b) => a - b);
    const title = t("lastInterruption", { time: clock.time(item.at) });
    return html`
      <section class="last" aria-label=${title}>
        <div class="row">
          <h3>${title}</h3>
          <button
            class="quiet"
            @click=${() => this.tap("undo_interruption", { interruption_id: id })}
          >
            <ha-icon icon="mdi:undo" aria-hidden="true"></ha-icon>${t("undo")}
          </button>
        </div>
        <p class="secondary" aria-hidden="true">${t("duration")}</p>
        <div class="chips minutes">
          ${choices.map(
            (choice) => html`
              <button
                aria-pressed=${choice === minutes}
                aria-label=${t("minutesLong", { count: choice })}
                @click=${() => {
                  if (choice !== minutes) this.setDuration(phase, id, choice);
                }}
              >
                ${(Math.round(choice * 10) / 10).toLocaleString(this.hass?.locale.language)}
              </button>
            `,
          )}
        </div>
      </section>
    `;
  }

  private renderCaregivers(view: LiveView) {
    const { t } = this;
    if (view.caregivers.length === 0) return nothing;
    const { current } = view;
    const selected = current
      ? current.caregiver_id
      : this.chosenCaregiver === undefined
        ? view.preselected_caregiver
        : this.chosenCaregiver;
    return html`
      <section aria-labelledby="caregiver">
        <h3 id="caregiver">${t("caregiver")}</h3>
        <div class="chips">
          ${view.caregivers.map(
            ({ id, label }) => html`
              <button
                aria-pressed=${id === selected}
                @click=${() => this.chooseCaregiver(view, id === selected ? null : id)}
              >
                ${label}
              </button>
            `,
          )}
        </div>
      </section>
    `;
  }

  private renderSound(sound: Sound) {
    const { t } = this;
    const title = html`<h3 id="sound">${t("sound")}</h3>`;
    const problem =
      sound.error && !this.error
        ? html`<p class="secondary" role="status">${this.reason(sound.error)}</p>`
        : nothing;
    if (!sound.ends_at) {
      const duration = formatDuration(sound.minutes * MINUTE);
      return html`
        <section aria-labelledby="sound">
          ${title}
          <button @click=${() => this.tap("start_sound")}>
            <ha-icon icon="mdi:music-note" aria-hidden="true"></ha-icon>
            ${t("startSound", { duration })}
          </button>
          ${problem}
        </section>
      `;
    }
    const remaining = (Date.parse(sound.ends_at) - this.now) / 1000;
    // Rounded up, so it does not show 0 minutes while the sound is still playing
    const duration = formatDuration(remaining + MINUTE - 1);
    return html`
      <section aria-labelledby="sound">
        <div class="row">
          <div>
            ${title}
            <p>${remaining > 0 ? t("soundRemaining", { duration }) : t("soundStopping")}</p>
          </div>
          <button class="stop" @click=${() => this.tap("stop_sound")}>
            <ha-icon icon="mdi:stop" aria-hidden="true"></ha-icon>${t("stopSound")}
          </button>
        </div>
        ${problem}
        <div class="chips" role="group" aria-label=${t("timer")}>
          ${SOUND_MINUTES.map(
            (minutes) => html`
              <button
                aria-label=${`${t("timer")}: ${t("minutesLong", { count: minutes })}`}
                @click=${() => this.tap("start_sound", { duration: minutes })}
              >
                ${t("minutes", { count: minutes })}
              </button>
            `,
          )}
        </div>
      </section>
    `;
  }

  private renderSuggestion(suggestion: Suggestion, clock: Clock) {
    const { t, now } = this;
    const remaining = (Date.parse(suggestion.suggested) - now) / 1000;
    const due =
      remaining >= MINUTE
        ? t("in", { duration: formatDuration(remaining) })
        : remaining > -MINUTE
          ? t("now")
          : t("overdue", { duration: formatDuration(-remaining) });
    return html`
      <section aria-labelledby="next">
        <h3 id="next">${t("nextSleep")}</h3>
        <p class="next">
          <strong>${t(suggestion.type)} ${due}</strong>
          <span class="secondary">${t("around", { time: clock.time(suggestion.suggested) })}</span>
        </p>
        <p class="secondary">
          ${t("between", {
            from: clock.time(suggestion.earliest),
            to: clock.time(suggestion.latest),
          })}
          ${
            suggestion.bedtime && suggestion.type === "nap"
              ? html`· ${t("bedtime", { time: clock.time(suggestion.bedtime) })}`
              : nothing
          }
        </p>
        <p class="secondary small">${t(`basis_${suggestion.basis}`)}</p>
      </section>
    `;
  }

  private renderWakeUp(wakeUp: WakeForecast, clock: Clock) {
    const { t } = this;
    const expected = Date.parse(wakeUp.expected);
    const remaining = (expected - this.now) / 1000;
    const hasChanged = Math.abs(expected - Date.parse(wakeUp.original)) >= FORECAST_TOLERANCE;
    return html`
      <section aria-labelledby="wake">
        <h3 id="wake">${t("wakeUp")}</h3>
        <p class="next">
          <strong>
            ${remaining >= MINUTE ? t("in", { duration: formatDuration(remaining) }) : t("anyTime")}
          </strong>
          <span class="secondary">${t("around", { time: clock.time(wakeUp.expected) })}</span>
        </p>
        ${
          hasChanged
            ? html`<p class="secondary">
                ${t("originally", { time: clock.time(wakeUp.original) })}
              </p>`
            : nothing
        }
        <p class="secondary">
          ${t("between", { from: clock.time(wakeUp.earliest), to: clock.time(wakeUp.latest) })}
        </p>
        <p class="secondary small">${t("basis_habits")}</p>
      </section>
    `;
  }

  private renderToday(view: LiveView) {
    const { t } = this;
    const today = view.days.at(-1);
    if (!today) return nothing;
    const interruptions = view.sleeps
      .filter((phase) => phase.day === today.day)
      .reduce((sum, phase) => sum + phase.interruptions.length, 0);
    const values: [TextKey, string, string?][] = [
      ["timeAwake", today.awake === null ? "–" : formatShort(today.awake)],
      ["naps", String(today.naps), today.naps ? formatShort(today.nap_sleep) : undefined],
      ["nightSleep", today.night ? formatShort(today.night.net_sleep) : "–"],
      ["interruptions", String(interruptions)],
    ];
    return html`
      <section aria-labelledby="today">
        <h3 id="today">${t("today")}</h3>
        <dl>
          ${values.map(
            ([label, value, detail]) => html`
              <div>
                <dt>${t(label)}</dt>
                <dd>${value}${detail ? html` <small>${detail}</small>` : nothing}</dd>
              </div>
            `,
          )}
        </dl>
      </section>
    `;
  }

  private renderHistory(view: LiveView, clock: Clock) {
    const { t } = this;
    return html`
      <section aria-labelledby="history">
        <div class="row">
          <h3 id="history">${t("history")}</h3>
          <button class="quiet" @click=${() => this.openDialog(null)}>
            <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>${t("add")}
          </button>
        </div>
        <div class="legend secondary" aria-hidden="true">
          <span><i class="night"></i>${t("night")}</span>
          <span><i class="nap"></i>${t("nap")}</span>
          <span><i class="gap"></i>${t("interruption")}</span>
        </div>
        <div class="axis secondary" aria-hidden="true">
          ${[0, 6, 12, 18, 24].map((hour) => html`<span>${hour}</span>`)}
        </div>
        <ul>
          ${[...view.days].reverse().map((day) => this.renderDay(view, day, clock))}
        </ul>
      </section>
    `;
  }

  private renderDay(view: LiveView, day: DaySummary, clock: Clock) {
    const { t, now } = this;
    const isOpen = this.openDay === day.day;
    const segments = segmentsOfDay(view.sleeps, day.day, clock, now);
    const total = (day.night?.net_sleep ?? 0) + day.nap_sleep;
    const summary =
      total > 0
        ? t(day.naps === 1 ? "daySummaryOne" : "daySummary", {
            night: day.night ? formatShort(day.night.net_sleep) : "–",
            count: day.naps,
            naps: day.naps ? formatShort(day.nap_sleep) : "",
          }).trim()
        : t("noSleep");
    return html`
      <li>
        <button
          class="day quiet"
          aria-expanded=${isOpen}
          aria-label=${`${clock.longDay(day.day)}: ${summary}`}
          @click=${() => {
            this.openDay = isOpen ? null : day.day;
          }}
        >
          <span>${clock.day(day.day)}</span>
          ${this.renderTimeline(segments, clock)}
          <span class="total">${total > 0 ? formatShort(total) : "–"}</span>
        </button>
        ${
          isOpen
            ? html`
                <div class="details">
                  <p class="secondary">${summary}</p>
                  <ul>
                    ${segments.map(({ phase }) => this.renderPhase(phase, clock))}
                  </ul>
                </div>
              `
            : nothing
        }
      </li>
    `;
  }

  /** The list of the day below has the same values as text. */
  private renderTimeline(segments: Segment[], clock: Clock) {
    const percent = (share: number): string => `${(share * 100).toFixed(2)}%`;
    /** Short sleep gets a bar that is wide enough to be seen, within the day. */
    const bar = ({ from, to }: Segment) => {
      const width = Math.max(to - from, SHORTEST_BAR);
      return { x: percent(Math.min(from, 1 - width)), width: percent(width) };
    };
    return html`
      <svg class="timeline" aria-hidden="true">
        ${[0.25, 0.5, 0.75].map(
          (share) => svg`<line x1=${percent(share)} x2=${percent(share)} y1="0" y2="100%" />`,
        )}
        ${segments.map((segment) => {
          const { x, width } = bar(segment);
          return svg`
            <g>
              <title>${this.describe(segment.phase, clock)}</title>
              <rect class=${segment.type} x=${x} y="3" height="14" rx="3" width=${width} />
              ${segment.interruptions.map(
                (gap) => svg`
                  <rect class="gap" x=${percent(gap.from)} y="3" height="14"
                    width=${percent(gap.to - gap.from)} />`,
              )}
            </g>`;
        })}
      </svg>
    `;
  }

  private describe(phase: SleepPhase, clock: Clock): string {
    const end = phase.end ? clock.time(phase.end) : this.t("ongoing");
    return `${this.t(phase.type)} ${clock.time(phase.start)} – ${end}`;
  }

  private renderPhase(phase: SleepPhase, clock: Clock) {
    const { t } = this;
    const count = phase.interruptions.length;
    const details = [
      t("net", { duration: formatDuration(netSeconds(phase, this.now)) }),
      count === 0
        ? null
        : count === 1
          ? t("interruptionCountOne")
          : t("interruptionCount", { count }),
      phase.location && t(phase.location),
      phase.caregiver_label,
    ].filter(Boolean);
    const title = this.describe(phase, clock);
    return html`
      <li class="phase">
        <i class=${phase.type} aria-hidden="true"></i>
        <div>
          <strong>${title}</strong>
          <p class="secondary">${details.join(" · ")}</p>
          ${phase.note ? html`<p class="note">${phase.note}</p>` : nothing}
        </div>
        <button
          class="quiet"
          aria-label=${`${t("edit")}: ${title}`}
          @click=${() => this.openDialog(phase)}
        >
          <ha-icon icon="mdi:pencil" aria-hidden="true"></ha-icon>
        </button>
      </li>
    `;
  }

  static override styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }
      ha-card {
        display: grid;
        gap: 20px;
        padding: 16px;
        container-type: inline-size;
      }
      h2 {
        color: var(--secondary-text-color);
        font-size: 16px;
        font-weight: 500;
      }
      .state {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 10px;
        margin: 4px 0;
        font-size: 28px;
        line-height: 1.2;
      }
      .state ha-icon {
        --mdc-icon-size: 28px;
      }
      .state .name {
        font-weight: 600;
      }
      button.big {
        width: 100%;
        min-height: 76px;
        border-radius: 18px;
        font-size: 18px;
      }
      .big ha-icon {
        --mdc-icon-size: 28px;
      }
      /* Two rows for 1 to 10 */
      .minutes {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
      }
      .minutes button {
        padding: 8px 0;
      }
      .pair {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      /* Icon above the text, so long words fit on a phone */
      .pair .big {
        flex-direction: column;
        gap: 4px;
        min-height: 92px;
        padding: 8px 4px;
        font-size: 17px;
      }
      .files {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0 8px;
      }
      .next {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 2px 10px;
      }
      .next strong {
        font-size: 20px;
        font-weight: 600;
      }
      dl {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin: 0;
      }
      @container (min-width: 440px) {
        dl {
          grid-template-columns: repeat(4, 1fr);
        }
      }
      dt {
        color: var(--secondary-text-color);
        font-size: 13px;
      }
      dd {
        margin: 0;
        font-size: 20px;
        font-weight: 500;
      }
      dd small {
        color: var(--secondary-text-color);
        font-size: 14px;
        font-weight: 400;
      }
      .legend {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 16px;
        font-size: 12px;
      }
      .legend span {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      i {
        flex: none;
        width: 10px;
        height: 10px;
        border-radius: 3px;
      }
      i.night {
        background: var(--schlummer-night);
      }
      i.nap {
        background: var(--schlummer-nap);
      }
      i.gap {
        border: 1px solid var(--secondary-text-color);
      }
      .axis,
      .day {
        display: grid;
        grid-template-columns: 46px minmax(0, 1fr) 58px;
        gap: 8px;
      }
      /* The labels stand below the lines of the timeline */
      .axis {
        display: flex;
        justify-content: space-between;
        gap: 0;
        margin: 0 58px 0 46px;
        font-size: 11px;
      }
      .axis span {
        width: 16px;
        text-align: center;
      }
      button.day {
        width: 100%;
        padding: 0;
        border-radius: 6px;
        font-weight: 400;
        text-align: left;
      }
      .total {
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      .timeline {
        display: block;
        width: 100%;
        height: 20px;
        border-radius: 4px;
        background: var(--schlummer-soft);
      }
      .timeline line {
        stroke: var(--schlummer-line);
      }
      .timeline .night {
        fill: var(--schlummer-night);
      }
      .timeline .nap {
        fill: var(--schlummer-nap);
      }
      .timeline .gap {
        fill: var(--ha-card-background, var(--card-background-color, #fff));
      }
      .details {
        display: grid;
        gap: 8px;
        padding: 4px 0 12px;
        border-bottom: 1px solid var(--schlummer-line);
      }
      .phase {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 52px;
        padding: 4px 0;
      }
      .phase div {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .phase strong {
        font-weight: 500;
      }
      .phase button {
        width: 44px;
        padding: 0;
      }
      .note {
        white-space: pre-line;
      }
    `,
  ];
}

customElements.define(CARD_TAG, SchlummerCard);

/** Makes the card known to the dialog that adds cards. */
const translate = createTranslate(navigator.language);
const cardWindow = window as Window & { customCards?: Record<string, unknown>[] };
cardWindow.customCards ??= [];
cardWindow.customCards.push({
  type: CARD_TAG,
  name: "Schlummer",
  description: translate("cardDescription"),
  preview: true,
  documentationURL: DOCUMENTATION,
  getEntitySuggestion: (hass: HomeAssistant, entityId: string) => {
    const entity = hass.entities[entityId];
    if (entity?.platform !== DOMAIN || !entity.device_id) return null;
    return { config: { type: `custom:${CARD_TAG}`, device_id: entity.device_id } };
  },
});
