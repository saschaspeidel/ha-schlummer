/**
 * Dialog to import records from a CSV file, with a preview before anything is saved.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { LitElement, css, html, nothing } from "lit";
import { property, query, state } from "lit/decorators.js";

import { dialogStyles } from "./entry-dialog";
import type { TextKey, Translate } from "./localize";
import { sharedStyles } from "./styles";
import type { ImportResult } from "./types";

/** Sends a file. Resolves to the result, or to an error message. */
export type SendFile = (file: Blob, preview: boolean) => Promise<ImportResult | string>;

export class ImportDialog extends LitElement {
  @property({ attribute: false }) t!: Translate;
  @property({ attribute: false }) send!: SendFile;
  /** Returns the text for the key of a reason. */
  @property({ attribute: false }) reason!: (key: string) => string;
  @property({ attribute: false }) child = "";
  @property({ type: Boolean, reflect: true }) dark = false;

  @state() private file: File | null = null;
  @state() private result: ImportResult | null = null;
  @state() private isDone = false;
  @state() private busy = false;
  @state() private error: string | null = null;

  @query("dialog") private dialog!: HTMLDialogElement;
  @query("input") private input?: HTMLInputElement;

  open(): void {
    this.reset();
    if (this.input) this.input.value = "";
    this.dialog.showModal();
  }

  private reset(): void {
    this.file = null;
    this.result = null;
    this.isDone = false;
    this.error = null;
  }

  private async choose(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    this.reset();
    if (!file) return;
    this.file = file;
    await this.transfer(file, true);
  }

  private async submit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.file && this.canImport) await this.transfer(this.file, false);
  }

  private async transfer(file: File, preview: boolean): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.error = null;
    const result = await this.send(file, preview);
    this.busy = false;
    // Another file could have been chosen in the meantime
    if (file !== this.file) return;
    if (typeof result === "string") {
      this.error = result;
      return;
    }
    this.result = result;
    this.isDone = !preview;
  }

  private get canImport(): boolean {
    const { result } = this;
    return !this.busy && !this.isDone && !!result && result.sleeps + result.measurements > 0;
  }

  protected override render() {
    const { t } = this;
    return html`
      <dialog aria-labelledby="title">
        <form novalidate @submit=${this.submit}>
          <h2 id="title">${t("import")}</h2>
          <p class="secondary">${t("importHelp", { name: this.child })}</p>
          <label>
            ${t("file")}
            <input
              type="file"
              accept=".csv,text/csv"
              ?disabled=${this.busy || this.isDone}
              @change=${this.choose}
            />
          </label>
          <div role="status">
            ${this.busy ? html`<p>${t("loading")}</p>` : nothing}
            ${this.result ? this.renderResult(this.result) : nothing}
          </div>
          ${this.error ? html`<div class="alert" role="alert">${this.error}</div>` : nothing}
          <div class="buttons">
            <span class="space"></span>
            <button type="button" class="quiet" @click=${() => this.dialog.close()}>
              ${t(this.isDone ? "close" : "cancel")}
            </button>
            ${
              this.isDone
                ? nothing
                : html`<button class="primary" ?disabled=${!this.canImport}>
                    ${t("importNow")}
                  </button>`
            }
          </div>
        </form>
      </dialog>
    `;
  }

  private renderResult(result: ImportResult) {
    const { t } = this;
    const counts: [TextKey, number][] = [
      ["importSleeps", result.sleeps],
      ["importMeasurements", result.measurements],
      ["importKnown", result.known],
      ["importSkipped", result.skipped],
    ];
    return html`
      <p><strong>${t(this.isDone ? "importDone" : "importPreview")}</strong></p>
      <ul>
        ${counts.map(([label, count]) => html`<li>${t(label, { count })}</li>`)}
      </ul>
      ${
        result.problems.length > 0
          ? html`
              <details>
                <summary>${t("importProblems")}</summary>
                <ul>
                  ${result.problems.map(
                    ({ line, key }) => html`
                      <li>${t("importLine", { line })}: ${this.reason(key)}</li>
                    `,
                  )}
                </ul>
                ${
                  result.skipped > result.problems.length
                    ? html`<p>
                        ${t("importMore", { count: result.skipped - result.problems.length })}
                      </p>`
                    : nothing
                }
              </details>
            `
          : nothing
      }
    `;
  }

  static override styles = [
    sharedStyles,
    dialogStyles,
    css`
      li {
        padding: 2px 0;
      }
      summary {
        min-height: 44px;
        padding: 12px 0;
        cursor: pointer;
      }
      button:disabled {
        opacity: 0.5;
        cursor: default;
      }
    `,
  ];
}

customElements.define("schlummer-import-dialog", ImportDialog);
