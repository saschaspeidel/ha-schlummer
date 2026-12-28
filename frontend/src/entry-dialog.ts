/**
 * Base of the dialogs that add, change and delete an entry.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { LitElement, type TemplateResult, css, html, nothing } from "lit";
import { property, query, state } from "lit/decorators.js";

import type { TextKey, Translate } from "./localize";

/** Runs an action. Resolves to an error message, or to null if it worked. */
export type RunAction = (action: string, data: Record<string, unknown>) => Promise<string | null>;

/** Every entry counts its changes, to detect an edit of outdated data. */
export interface Entry {
  id: string;
  revision: number;
}

/**
 * Uses the browser's own dialog and form fields. They bring the focus handling,
 * the keyboard operation and the date pickers of the phone. The components of
 * the frontend are not a public interface and may change.
 */
export abstract class EntryDialog<EntryType extends Entry> extends LitElement {
  @property({ attribute: false }) t!: Translate;
  @property({ attribute: false }) run!: RunAction;
  /** The latest version of the entry, or undefined after it was deleted. */
  @property({ attribute: false }) latest?: EntryType;
  @property({ type: Boolean, reflect: true }) dark = false;

  /** The version the form was filled with, or null for a new entry. */
  @state() protected entry: EntryType | null = null;
  @state() protected isOpen = false;
  @state() protected error: string | null = null;
  @state() private confirmDelete = false;
  @state() private busy = false;

  @query("dialog") private dialog!: HTMLDialogElement;

  protected abstract readonly deleteQuestion: TextKey;

  /** Fills the form with the values of an entry. */
  protected abstract load(entry: EntryType): void;

  /** Returns the title and the fields of the form. */
  protected abstract renderFields(entry: EntryType | null): TemplateResult;

  /** Sends the form. */
  protected abstract save(): Promise<void>;

  /** Deletes the entry. */
  protected abstract deleteEntry(entry: EntryType): Promise<void>;

  /** Shows the dialog. The form of a new entry is filled before. */
  protected async show(entry: EntryType | null): Promise<void> {
    this.setEntry(entry);
    this.isOpen = true;
    await this.updateComplete;
    this.dialog.showModal();
  }

  private setEntry(entry: EntryType | null): void {
    this.entry = entry;
    this.error = null;
    this.confirmDelete = false;
    if (entry) this.load(entry);
  }

  protected close(): void {
    this.dialog.close();
  }

  private closed(): void {
    this.isOpen = false;
    this.entry = null;
  }

  private submit(event: Event): void {
    event.preventDefault();
    if (!this.busy) void this.save();
  }

  protected async send(action: string, data: Record<string, unknown>): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.error = null;
    this.error = await this.run(action, data);
    this.busy = false;
    if (this.error === null) this.close();
  }

  protected override render() {
    const { entry } = this;
    return html`
      <dialog aria-labelledby="title" @close=${this.closed}>
        ${
          this.isOpen
            ? html`
                <form novalidate @submit=${this.submit}>
                  ${this.renderConflict(entry)} ${this.renderFields(entry)}
                  ${
                    this.error ? html`<div class="alert" role="alert">${this.error}</div>` : nothing
                  }
                  ${
                    entry && this.confirmDelete
                      ? this.renderDeleteQuestion(entry)
                      : this.renderButtons(entry)
                  }
                </form>
              `
            : nothing
        }
      </dialog>
    `;
  }

  /** Tells that somebody else changed the entry while the form is open. */
  private renderConflict(entry: EntryType | null) {
    const { latest } = this;
    if (!entry || this.busy || latest?.revision === entry.revision) return nothing;
    return html`
      <div class="alert" role="alert">
        <span>${this.t(latest ? "changedMeanwhile" : "deletedMeanwhile")}</span>
        ${
          latest
            ? html`
                <button type="button" @click=${() => this.setEntry(latest)}>
                  ${this.t("loadNew")}
                </button>
              `
            : nothing
        }
      </div>
    `;
  }

  private renderButtons(entry: EntryType | null) {
    const { t } = this;
    return html`
      <div class="buttons">
        ${
          entry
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

  private renderDeleteQuestion(entry: EntryType) {
    const { t } = this;
    return html`
      <div class="alert" role="alertdialog" aria-labelledby="question">
        <span id="question">${t(this.deleteQuestion)}</span>
        <button
          id="keep"
          type="button"
          @click=${() => {
            this.confirmDelete = false;
          }}
        >
          ${t("cancel")}
        </button>
        <button type="button" class="danger" @click=${() => this.deleteEntry(entry)}>
          ${t("delete")}
        </button>
      </div>
    `;
  }
}

/** Returns the text of the field an event comes from. */
export function valueOf(event: Event): string {
  return (event.target as HTMLInputElement).value;
}

export const dialogStyles = css`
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
  /* iOS adds the padding to the width of these fields and makes them higher, unless its
     own look is turned off. The value would also be centered. */
  input:is([type="date"], [type="time"], [type="datetime-local"]) {
    -webkit-appearance: none;
    appearance: none;
    max-width: 100%;
    text-align: left;
  }
  input::-webkit-date-and-time-value {
    min-height: 1.4em;
    text-align: left;
  }
  :host([dark]) :is(input, select, textarea) {
    color-scheme: dark;
  }
  option {
    background: var(--card-background-color, #fff);
    color: var(--primary-text-color, #000);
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
`;
