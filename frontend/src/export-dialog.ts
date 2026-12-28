/**
 * Dialog to download the records of a period as CSV.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { LitElement, html, nothing } from "lit";
import { property, query, state } from "lit/decorators.js";

import { dialogStyles, valueOf } from "./entry-dialog";
import type { Translate } from "./localize";
import { sharedStyles } from "./styles";
import { addDays } from "./time";

/** Downloads a period. Resolves to false if it failed. */
export type Download = (first: string, last: string) => Promise<boolean>;

/** Length of the suggested period, in days. */
const PERIOD = 90;

export class ExportDialog extends LitElement {
  @property({ attribute: false }) t!: Translate;
  @property({ attribute: false }) download!: Download;
  @property({ type: Boolean, reflect: true }) dark = false;

  @state() private first = "";
  @state() private last = "";
  @state() private error: string | null = null;

  @query("dialog") private dialog!: HTMLDialogElement;

  /** Opens the dialog with a period that ends today. */
  open(today: string): void {
    this.first = addDays(today, 1 - PERIOD);
    this.last = today;
    this.error = null;
    this.dialog.showModal();
  }

  private async submit(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.first || !this.last || this.last < this.first) {
      this.error = this.t("invalidPeriod");
      return;
    }
    this.error = null;
    if (await this.download(this.first, this.last)) this.dialog.close();
    else this.error = this.t("failed");
  }

  protected override render() {
    const { t } = this;
    return html`
      <dialog aria-labelledby="title">
        <form novalidate @submit=${this.submit}>
          <h2 id="title">${t("export")}</h2>
          <p class="secondary">${t("exportHelp")}</p>
          <label>
            ${t("firstDay")}
            <input
              type="date"
              name="first"
              .value=${this.first}
              @change=${(event: Event) => {
                this.first = valueOf(event);
              }}
            />
          </label>
          <label>
            ${t("lastDay")}
            <input
              type="date"
              name="last"
              .value=${this.last}
              @change=${(event: Event) => {
                this.last = valueOf(event);
              }}
            />
          </label>
          ${this.error ? html`<div class="alert" role="alert">${this.error}</div>` : nothing}
          <div class="buttons">
            <span class="space"></span>
            <button type="button" class="quiet" @click=${() => this.dialog.close()}>
              ${t("cancel")}
            </button>
            <button class="primary">${t("download")}</button>
          </div>
        </form>
      </dialog>
    `;
  }

  static override styles = [sharedStyles, dialogStyles];
}

customElements.define("schlummer-export-dialog", ExportDialog);
