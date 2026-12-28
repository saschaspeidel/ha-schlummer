/**
 * Dialog to add, change and delete a sleep phase.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { LitElement, css, html, nothing } from "lit";
import { property, query, state } from "lit/decorators.js";

import type { TextKey, Translate } from "./localize";
import { type Draft, type DraftInterruption, changedFields, toDraft } from "./sleep";
import { sharedStyles } from "./styles";
import { type Clock, HOUR } from "./time";
import { type Caregiver, LOCATIONS, type SleepPhase, type SleepType } from "./types";

/** Runs an action. Resolves to an error message, or to null if it worked. */
export type RunAction = (action: string, data: Record<string, unknown>) => Promise<string | null>;

/**
 * Uses the browser's own dialog and form fields. They bring the focus handling,
 * the keyboard operation and the date pickers of the phone. The components of
 * the frontend are not a public interface and may change.
 */
export class SleepDialog extends LitElement {
  @property({ attribute: false }) t!: Translate;
  @property({ attribute: false }) clock!: Clock;
  @property({ attribute: false }) run!: RunAction;
  @property({ attribute: false }) caregivers: Caregiver[] = [];
  /** The latest version of the phase, or undefined after it was deleted. */
  @property({ attribute: false }) latest?: SleepPhase;
  @property({ attribute: false }) interruptionMinutes = 5;
  @property({ type: Boolean, reflect: true }) dark = false;

  /** The version the form was filled with, or null for a new phase. */
  @state() private phase: SleepPhase | null = null;
  @state() private draft: Draft | null = null;
  @state() private error: string | null = null;
  @state() private confirmDelete = false;
  @state() private busy = false;
  private original: Draft | null = null;

  @query("dialog") private dialog!: HTMLDialogElement;

  /** Opens the dialog for a phase, or for a new one that ends now. */
  async open(phase: SleepPhase | null, now: number, caregiver: string | null): Promise<void> {
    this.phase = phase;
    this.load(
      phase
        ? toDraft(phase, this.clock)
        : {
            type: "",
            start: this.clock.local(now - HOUR * 1000),
            end: this.clock.local(now),
            interruptions: [],
            location: "",
            caregiver: caregiver ?? "",
            note: "",
          },
    );
    await this.updateComplete;
    this.dialog.showModal();
  }

  private load(draft: Draft): void {
    this.draft = draft;
    this.original = this.phase ? structuredClone(draft) : null;
    this.error = null;
    this.confirmDelete = false;
  }

  private close(): void {
    this.dialog.close();
  }

  private closed(): void {
    this.draft = null;
    this.phase = null;
    this.dispatchEvent(new CustomEvent("closed"));
  }

  private reloadPhase(): void {
    if (!this.latest) return;
    this.phase = this.latest;
    this.load(toDraft(this.latest, this.clock));
  }

  private set(changes: Partial<Draft>): void {
    if (this.draft) this.draft = { ...this.draft, ...changes };
  }

  private setInterruption(index: number, changes: Partial<DraftInterruption>): void {
    this.set({
      interruptions: (this.draft?.interruptions ?? []).map((item, position) =>
        position === index ? { ...item, ...changes } : item,
      ),
    });
  }

  private addInterruption(): void {
    if (!this.draft) return;
    const time = this.draft.start.slice(11, 16);
    const minutes = String(this.interruptionMinutes);
    this.set({ interruptions: [...this.draft.interruptions, { time, minutes }] });
  }

  private async save(event: Event): Promise<void> {
    event.preventDefault();
    const { draft, original, phase } = this;
    if (!draft || this.busy) return;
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

  private async deletePhase(): Promise<void> {
    if (!this.phase) return;
    await this.send("delete_sleep", { sleep_id: this.phase.id, revision: this.phase.revision });
  }

  private async send(action: string, data: Record<string, unknown>): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.error = null;
    this.error = await this.run(action, data);
    this.busy = false;
    if (this.error === null) this.close();
  }

  protected override render() {
    const { draft, phase } = this;
    return html`
      <dialog aria-labelledby="title" @close=${this.closed}>
        ${draft ? this.renderForm(draft, phase) : nothing}
      </dialog>
    `;
  }

  private renderForm(draft: Draft, phase: SleepPhase | null) {
    const { t } = this;
    return html`
      <form novalidate @submit=${this.save}>
        <h2 id="title">${t(phase ? "editSleep" : "add")}</h2>
        ${this.renderConflict(phase)}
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
        <fieldset>
          <legend>${t("interruptions")}</legend>
          ${draft.interruptions.map((item, index) => this.renderInterruption(item, index))}
          <button type="button" @click=${this.addInterruption}>
            <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>${t("addInterruption")}
          </button>
        </fieldset>
        <label>
          ${t("location")}
          <select
            name="location"
            @change=${(event: Event) => this.set({ location: valueOf(event) })}
          >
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
        ${this.error ? html`<div class="alert" role="alert">${this.error}</div>` : nothing}
        ${this.confirmDelete ? this.renderDeleteQuestion() : this.renderButtons(phase)}
      </form>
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
              interruptions: this.draft?.interruptions.filter((_, other) => other !== index) ?? [],
            })}
        >
          <ha-icon icon="mdi:close" aria-hidden="true"></ha-icon>
        </button>
      </div>
    `;
  }

  /** Tells that somebody else changed the phase while the form is open. */
  private renderConflict(phase: SleepPhase | null) {
    if (!phase || this.busy || this.latest?.revision === phase.revision) return nothing;
    const text: TextKey = this.latest ? "changedMeanwhile" : "deletedMeanwhile";
    return html`
      <div class="alert" role="alert">
        <span>${this.t(text)}</span>
        ${
          this.latest
            ? html`<button type="button" @click=${this.reloadPhase}>${this.t("loadNew")}</button>`
            : nothing
        }
      </div>
    `;
  }

  private renderButtons(phase: SleepPhase | null) {
    const { t } = this;
    return html`
      <div class="buttons">
        ${
          phase
            ? html`
                <button type="button" class="danger" @click=${this.askToDelete}>
                  ${t("delete")}
                </button>
              `
            : nothing
        }
        <span class="space"></span>
        <button type="button" class="quiet" @click=${this.close}>${t("cancel")}</button>
        <button class="primary">${t("save")}</button>
      </div>
    `;
  }

  private async askToDelete(): Promise<void> {
    this.confirmDelete = true;
    await this.updateComplete;
    // The pressed button is gone. The harmless answer gets the focus.
    this.renderRoot.querySelector<HTMLElement>("#keep")?.focus();
  }

  private renderDeleteQuestion() {
    const { t } = this;
    return html`
      <div class="alert" role="alertdialog" aria-labelledby="question">
        <span id="question">${t("deleteQuestion")}</span>
        <button
          id="keep"
          type="button"
          @click=${() => {
            this.confirmDelete = false;
          }}
        >
          ${t("cancel")}
        </button>
        <button type="button" class="danger" @click=${this.deletePhase}>${t("delete")}</button>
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
    css`
      dialog {
        width: min(480px, 100vw);
        max-width: none;
        max-height: min(92dvh, 900px);
        margin: auto;
        padding: 0;
        border: none;
        border-radius: 20px;
        background: var(--ha-card-background, var(--card-background-color, #fff));
        color: inherit;
        overscroll-behavior: contain;
      }
      dialog::backdrop {
        background: rgb(0 0 0 / 60%);
      }
      /* On a phone, the dialog sits at the bottom, within reach of the thumb */
      @media (max-width: 500px) {
        dialog {
          margin-bottom: 0;
          border-bottom-left-radius: 0;
          border-bottom-right-radius: 0;
        }
      }
      form {
        display: grid;
        gap: 16px;
        padding: 20px 20px calc(20px + env(safe-area-inset-bottom));
      }
      h2 {
        font-size: 20px;
        font-weight: 500;
      }
      fieldset {
        display: grid;
        gap: 8px;
        min-width: 0;
        margin: 0;
        padding: 0;
        border: none;
      }
      legend {
        padding: 0 0 6px;
      }
      label {
        display: grid;
        gap: 6px;
        min-width: 0;
      }
      input,
      select,
      textarea {
        width: 100%;
        min-width: 0;
        min-height: 48px;
        padding: 10px 12px;
        border: 1px solid var(--secondary-text-color, #888);
        border-radius: 10px;
        background: var(--schlummer-soft);
        color: inherit;
        color-scheme: light;
        /* iOS zooms into fields with smaller text */
        font: inherit;
        font-size: 16px;
      }
      :host([dark]) :is(input, select, textarea) {
        color-scheme: dark;
      }
      option {
        background: var(--card-background-color, #fff);
        color: var(--primary-text-color, #000);
      }
      .interruption {
        display: grid;
        grid-template-columns: 1fr 1fr auto;
        align-items: end;
        gap: 8px;
      }
      /* Always in reach, however long the form is */
      .buttons {
        position: sticky;
        bottom: 0;
        display: flex;
        gap: 8px;
        margin: 0 -20px calc(-20px - env(safe-area-inset-bottom));
        padding: 12px 20px calc(12px + env(safe-area-inset-bottom));
        border-top: 1px solid var(--schlummer-line);
        background: var(--ha-card-background, var(--card-background-color, #fff));
      }
      .space {
        flex: 1;
      }
    `,
  ];
}

function valueOf(event: Event): string {
  return (event.target as HTMLInputElement).value;
}

customElements.define("schlummer-sleep-dialog", SleepDialog);
