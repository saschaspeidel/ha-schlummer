/**
 * Dialog to add, change and delete weight and height.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { css, html } from "lit";
import { property, state } from "lit/decorators.js";

import { EntryDialog, dialogStyles, valueOf } from "./entry-dialog";
import { sharedStyles } from "./styles";
import type { Measurement } from "./types";

/** Values of the form. Empty texts stand for missing values. */
interface Draft {
  day: string;
  weight: string;
  height: string;
}

/** Returns the number of a field, or null if it is empty. */
function toNumber(text: string): number | null {
  return text === "" ? null : Number(text);
}

export class MeasurementDialog extends EntryDialog<Measurement> {
  /** The first and the last day that can be chosen. */
  @property({ attribute: false }) birthDate = "";
  @property({ attribute: false }) today = "";

  @state() private draft: Draft = { day: "", weight: "", height: "" };

  protected readonly deleteQuestion = "deleteMeasurementQuestion";

  /** Opens the dialog for a measurement, or for a new one of today. */
  async open(measurement: Measurement | null): Promise<void> {
    this.draft = { day: this.today, weight: "", height: "" };
    await this.show(measurement);
  }

  protected load(measurement: Measurement): void {
    this.draft = {
      day: measurement.day,
      weight: String(measurement.weight ?? ""),
      height: String(measurement.height ?? ""),
    };
  }

  private set(changes: Partial<Draft>): void {
    this.draft = { ...this.draft, ...changes };
  }

  protected async save(): Promise<void> {
    const { entry } = this;
    const { day, weight, height } = this.draft;
    // A number field is also empty if the browser cannot read the number
    const fields = [...this.renderRoot.querySelectorAll("input")];
    if (!day || fields.some((field) => field.validity.badInput)) {
      this.error = this.t("invalidMeasurement");
      return;
    }
    const values = { day, weight: toNumber(weight), height: toNumber(height) };
    await this.send(
      entry ? "update_measurement" : "create_measurement",
      entry ? { measurement_id: entry.id, revision: entry.revision, ...values } : values,
    );
  }

  protected async deleteEntry(measurement: Measurement): Promise<void> {
    await this.send("delete_measurement", {
      measurement_id: measurement.id,
      revision: measurement.revision,
    });
  }

  protected renderFields(measurement: Measurement | null) {
    const { t, draft } = this;
    return html`
      <h2 id="title">${t(measurement ? "editMeasurement" : "addMeasurement")}</h2>
      <label>
        ${t("day")}
        <input
          type="date"
          name="day"
          required
          min=${this.birthDate}
          max=${this.today}
          .value=${draft.day}
          @change=${(event: Event) => this.set({ day: valueOf(event) })}
        />
      </label>
      <div class="values">
        ${(["weight", "height"] as const).map(
          (kind) => html`
            <label>
              ${t(kind)} (${kind === "weight" ? "kg" : "cm"})
              <input
                type="number"
                inputmode="decimal"
                step="any"
                name=${kind}
                .value=${draft[kind]}
                @input=${(event: Event) => this.set({ [kind]: valueOf(event) })}
              />
            </label>
          `,
        )}
      </div>
    `;
  }

  static override styles = [
    sharedStyles,
    dialogStyles,
    css`
      .values {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }
    `,
  ];
}

customElements.define("schlummer-measurement-dialog", MeasurementDialog);
