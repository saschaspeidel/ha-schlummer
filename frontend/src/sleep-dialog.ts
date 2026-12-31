/**
 * Dialog to add, change and delete a sleep phase.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { css, html } from "lit";
import { property, state } from "lit/decorators.js";

import { EntryDialog, dialogStyles, valueOf } from "./entry-dialog";
import {
  DEFAULT_LOCATION,
  type Draft,
  type DraftInterruption,
  changedFields,
  toDraft,
} from "./sleep";
import { sharedStyles } from "./styles";
import { type Clock, HOUR } from "./time";
import { type Caregiver, LOCATIONS, type SleepPhase, type SleepType } from "./types";

export class SleepDialog extends EntryDialog<SleepPhase> {
  @property({ attribute: false }) clock!: Clock;
  @property({ attribute: false }) caregivers: Caregiver[] = [];
  @property({ attribute: false }) interruptionMinutes = 5;

  @state() private draft!: Draft;
  /** The values before any change, or null for a new phase. */
  private original: Draft | null = null;

  protected readonly deleteQuestion = "deleteQuestion";

  /** Opens the dialog for a phase, or for a new one that ends now. */
  async open(phase: SleepPhase | null, now: number, caregiver: string | null): Promise<void> {
    this.original = null;
    this.draft = {
      type: "",
      start: this.clock.local(now - HOUR * 1000),
      end: this.clock.local(now),
      laidDown: "",
      interruptions: [],
      location: DEFAULT_LOCATION,
      caregiver: caregiver ?? "",
      note: "",
    };
    await this.show(phase);
  }

  protected load(phase: SleepPhase): void {
    this.draft = toDraft(phase, this.clock);
    this.original = structuredClone(this.draft);
  }

  private set(changes: Partial<Draft>): void {
    this.draft = { ...this.draft, ...changes };
  }

  private setInterruption(index: number, changes: Partial<DraftInterruption>): void {
    this.set({
      interruptions: this.draft.interruptions.map((item, position) =>
        position === index ? { ...item, ...changes } : item,
      ),
    });
  }

  private addInterruption(): void {
    const time = this.draft.start.slice(11, 16);
    const minutes = String(this.interruptionMinutes);
    this.set({ interruptions: [...this.draft.interruptions, { time, minutes }] });
  }

  protected async save(): Promise<void> {
    const { draft, original, entry: phase } = this;
    if (!draft.start) {
      this.error = this.t("invalidTime");
      return;
    }
    const isValid = (item: DraftInterruption): boolean =>
      item.time !== "" && Number(item.minutes) > 0 && Number(item.minutes) <= 1440;
    if (!draft.interruptions.every(isValid)) {
      this.error = this.t("invalidDuration");
      return;
    }
    const fields = changedFields(draft, original, phase);
    if (phase && Object.keys(fields).length === 0) {
      this.close();
      return;
    }
    await this.send(
      phase ? "update_sleep" : "create_sleep",
      phase ? { sleep_id: phase.id, revision: phase.revision, ...fields } : fields,
    );
  }

  protected async deleteEntry(phase: SleepPhase): Promise<void> {
    await this.send("delete_sleep", { sleep_id: phase.id, revision: phase.revision });
  }

  protected renderFields(phase: SleepPhase | null) {
    const { t, draft } = this;
    return html`
      <h2 id="title">${t(phase ? "editSleep" : "add")}</h2>
      <fieldset>
        <legend>${t("type")}</legend>
        <div class="chips">
          ${(phase ? (["nap", "night"] as const) : (["", "nap", "night"] as const)).map(
            (type: SleepType | "") => html`
              <button
                type="button"
                aria-pressed=${draft.type === type}
                @click=${() => this.set({ type })}
              >
                ${t(type || "automatic")}
              </button>
            `,
          )}
        </div>
      </fieldset>
      <label>
        ${t("start")}
        <input
          type="datetime-local"
          name="start"
          required
          .value=${draft.start}
          @change=${(event: Event) => this.set({ start: valueOf(event) })}
        />
      </label>
      <label>
        ${t("end")}
        <input
          type="datetime-local"
          name="end"
          aria-describedby="end-help"
          .value=${draft.end}
          @change=${(event: Event) => this.set({ end: valueOf(event) })}
        />
        <small id="end-help" class="secondary">${t("endHelp")}</small>
      </label>
      <label>
        ${t("laidDown")}
        <input
          type="datetime-local"
          name="laid-down"
          aria-describedby="laid-down-help"
          .value=${draft.laidDown}
          @change=${(event: Event) => this.set({ laidDown: valueOf(event) })}
        />
        <small id="laid-down-help" class="secondary">${t("laidDownHelp")}</small>
      </label>
      <fieldset>
        <legend>${t("interruptions")}</legend>
        ${draft.interruptions.map((item, index) => this.renderInterruption(item, index))}
        <button type="button" @click=${this.addInterruption}>
          <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>${t("addInterruption")}
        </button>
      </fieldset>
      <label>
        ${t("location")}
        <select name="location" @change=${(event: Event) => this.set({ location: valueOf(event) })}>
          <option value="" ?selected=${draft.location === ""}>${t("noLocation")}</option>
          ${LOCATIONS.map(
            (location) => html`
              <option value=${location} ?selected=${draft.location === location}>
                ${t(location)}
              </option>
            `,
          )}
        </select>
      </label>
      <label>
        ${t("caregiver")}
        <select
          name="caregiver"
          @change=${(event: Event) => this.set({ caregiver: valueOf(event) })}
        >
          <option value="" ?selected=${draft.caregiver === ""}>${t("nobody")}</option>
          ${this.selectableCaregivers(phase).map(
            ({ id, label }) => html`
              <option value=${id} ?selected=${draft.caregiver === id}>${label}</option>
            `,
          )}
        </select>
      </label>
      <label>
        ${t("note")}
        <textarea
          name="note"
          rows="2"
          maxlength="1000"
          .value=${draft.note}
          @input=${(event: Event) => this.set({ note: valueOf(event) })}
        ></textarea>
      </label>
    `;
  }

  private renderInterruption(item: DraftInterruption, index: number) {
    const { t } = this;
    return html`
      <div class="interruption">
        <label>
          ${t("time")}
          <input
            type="time"
            .value=${item.time}
            @change=${(event: Event) => this.setInterruption(index, { time: valueOf(event) })}
          />
        </label>
        <label>
          ${t("duration")}
          <input
            type="number"
            inputmode="decimal"
            min="1"
            max="1440"
            .value=${item.minutes}
            @input=${(event: Event) => this.setInterruption(index, { minutes: valueOf(event) })}
          />
        </label>
        <button
          type="button"
          class="quiet"
          aria-label=${`${t("remove")}: ${t("interruption")} ${item.time}`}
          @click=${() =>
            this.set({
              interruptions: this.draft.interruptions.filter((_, other) => other !== index),
            })}
        >
          <ha-icon icon="mdi:close" aria-hidden="true"></ha-icon>
        </button>
      </div>
    `;
  }

  /** The caregivers in the settings, and the one of the phase if it was deleted. */
  private selectableCaregivers(phase: SleepPhase | null): Caregiver[] {
    const id = phase?.caregiver_id ?? phase?.caregiver_label;
    if (!phase || !id || this.caregivers.some((item) => item.id === id)) return this.caregivers;
    return [...this.caregivers, { id, label: phase.caregiver_label ?? id }];
  }

  static override styles = [
    sharedStyles,
    dialogStyles,
    css`
      .interruption {
        display: grid;
        grid-template-columns: 1fr 1fr auto;
        align-items: end;
        gap: 8px;
      }
    `,
  ];
}

customElements.define("schlummer-sleep-dialog", SleepDialog);
