/**
 * Section with the course of weight and height and the WHO percentiles.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { LitElement, css, html, nothing, svg } from "lit";
import { property, state } from "lit/decorators.js";

import { type Plot, type Size, plot, pointsOf } from "./growth";
import type { Translate } from "./localize";
import { sharedStyles } from "./styles";
import type { Clock } from "./time";
import type { GrowthCurves, GrowthKind, LiveView, Measurement } from "./types";

const UNITS = { weight: "kg", height: "cm" } as const;
/** Decimals that are shown at most. */
const DIGITS = { weight: 2, height: 1 } as const;

const HEIGHT = 220;
const MARGIN = { left: 30, right: 34, top: 8, bottom: 22 };

export class GrowthSection extends LitElement {
  @property({ attribute: false }) t!: Translate;
  @property({ attribute: false }) clock!: Clock;
  @property({ attribute: false }) view!: LiveView;
  @property({ attribute: false }) today = "";
  @property({ attribute: false }) curves: GrowthCurves | null = null;
  /** Opens the dialog for a measurement, or for a new one. */
  @property({ attribute: false }) edit!: (measurement: Measurement | null) => void;
  @property({ type: Boolean, reflect: true }) dark = false;

  @state() private kind: GrowthKind = "weight";
  /** The measurement with the pointer above. Otherwise, the latest one is described. */
  @state() private selected: string | null = null;
  @state() private showsList = false;
  @state() private width = 340;

  private readonly observer = new ResizeObserver(([entry]) => {
    if (entry && entry.contentRect.width > 0) this.width = Math.round(entry.contentRect.width);
  });

  override connectedCallback(): void {
    super.connectedCallback();
    this.observer.observe(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  protected override render() {
    const { t, view } = this;
    return html`
      <section aria-labelledby="growth">
        <div class="row">
          <h3 id="growth">${t("growth")}</h3>
          <button class="quiet" @click=${() => this.edit(null)}>
            <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>${t("addMeasurement")}
          </button>
        </div>
        ${
          view.measurements.length === 0
            ? html`<p class="secondary">${t("noMeasurements")}</p>`
            : this.renderContent(view.measurements)
        }
      </section>
    `;
  }

  private renderContent(measurements: Measurement[]) {
    const { t, showsList } = this;
    return html`
      <div class="chips" role="group" aria-label=${t("growth")}>
        ${(["weight", "height"] as const).map(
          (kind) => html`
            <button
              aria-pressed=${kind === this.kind}
              @click=${() => {
                this.kind = kind;
                this.selected = null;
              }}
            >
              ${t(kind)}
            </button>
          `,
        )}
      </div>
      ${this.renderCourse(measurements)}
      <p class="secondary small">${t(this.view.percentiles ? "percentileHelp" : "noSex")}</p>
      <button
        class="quiet list"
        aria-expanded=${showsList}
        @click=${() => {
          this.showsList = !showsList;
        }}
      >
        <ha-icon icon=${showsList ? "mdi:chevron-up" : "mdi:chevron-down"} aria-hidden="true">
        </ha-icon>
        ${t("allMeasurements", { count: measurements.length })}
      </button>
      ${
        showsList
          ? html`
              <ul>
                ${[...measurements].reverse().map((item) => this.renderMeasurement(item))}
              </ul>
            `
          : nothing
      }
    `;
  }

  private renderCourse(measurements: Measurement[]) {
    const { t, clock, kind } = this;
    const points = pointsOf(measurements, kind);
    const latest = points.at(-1);
    if (!latest) return html`<p class="secondary">${t("noMeasurements")}</p>`;
    const size: Size = { ...MARGIN, width: this.width, height: HEIGHT };
    const chart = plot(points, this.curves, kind, this.view.birth_date, this.today, size);
    const shown = points.find((point) => point.measurement.id === this.selected) ?? latest;
    return html`
      <p class="shown" aria-live="off">
        <strong>${this.format(kind, shown.value)}</strong>
        ${shown.percentile === null ? nothing : html`<span>${this.rank(shown.percentile)}</span>`}
        <span class="secondary">${clock.date(shown.measurement.day)}</span>
      </p>
      ${this.renderChart(chart, size, shown.measurement.id)}
    `;
  }

  /** The list below the chart has the same values as text. */
  private renderChart(chart: Plot, size: Size, shown: string) {
    const { t, kind } = this;
    const end = size.width - size.right;
    const floor = size.height - size.bottom;
    const marked = chart.points.find((point) => point.measurement.id === this.selected);
    return html`
      <svg
        role="img"
        aria-label=${t(kind === "weight" ? "weightChart" : "heightChart")}
        width=${size.width}
        height=${size.height}
        @pointermove=${(event: PointerEvent) => this.select(event, chart)}
        @pointerdown=${(event: PointerEvent) => this.select(event, chart)}
        @pointerleave=${() => {
          this.selected = null;
        }}
      >
        ${chart.values.map(
          ({ value, y }) => svg`
            <line class="grid" x1=${size.left} x2=${end} y1=${y} y2=${y} />
            <text x=${size.left - 6} y=${y} dy="0.35em" text-anchor="end">
              ${this.clock.number(value, 1)}
            </text>`,
        )}
        ${chart.ages.map(
          ({ months, x }) => svg`
            <text x=${x} y=${floor + 16} text-anchor="middle">${months}</text>`,
        )}
        ${chart.curves.map(
          ({ percentile, path, x, y, hasLabel }) => svg`
            <path class=${percentile === 50 ? "curve median" : "curve"} d=${path} />
            ${hasLabel ? svg`<text x=${x + 8} y=${y} dy="0.35em">P${percentile}</text>` : nothing}`,
        )}
        ${
          marked
            ? svg`<line class="marker" x1=${marked.x} x2=${marked.x} y1=${size.top} y2=${floor} />`
            : nothing
        }
        <path class="line" d=${chart.line} />
        ${chart.points.map(
          ({ measurement, x, y }) => svg`
            <circle cx=${x} cy=${y} r=${measurement.id === shown ? 6 : 4} />`,
        )}
      </svg>
    `;
  }

  /** Describes the measurement that is closest to the pointer. */
  private select(event: PointerEvent, chart: Plot): void {
    const left = (event.currentTarget as Element).getBoundingClientRect().left;
    const position = event.clientX - left;
    const distance = (point: { x: number }): number => Math.abs(point.x - position);
    const closest = chart.points.reduce((best, point) =>
      distance(point) < distance(best) ? point : best,
    );
    this.selected = closest.measurement.id;
  }

  private format(kind: GrowthKind, value: number): string {
    return `${this.clock.number(value, DIGITS[kind])}\u00a0${UNITS[kind]}`;
  }

  /** Far outside, a rounded percentile of 0 or 100 would be wrong. */
  private rank(percentile: number): string {
    const value = percentile < 1 ? "< 1" : percentile > 99 ? "> 99" : Math.round(percentile);
    return this.t("percentile", { value });
  }

  private renderMeasurement(item: Measurement) {
    const { t, clock } = this;
    const day = clock.date(item.day);
    const values = (["weight", "height"] as const).flatMap((kind) => {
      const [point] = pointsOf([item], kind);
      if (!point) return [];
      const rank = point.percentile === null ? "" : ` (${this.rank(point.percentile)})`;
      return [`${this.format(kind, point.value)}${rank}`];
    });
    return html`
      <li>
        <div>
          <strong>${day}</strong>
          <p class="secondary">${values.join(" · ")}</p>
        </div>
        <button class="quiet" aria-label=${`${t("edit")}: ${day}`} @click=${() => this.edit(item)}>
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
        min-width: 0;
      }
      .shown {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 2px 10px;
      }
      .shown strong {
        font-size: 20px;
        font-weight: 600;
      }
      svg {
        display: block;
        max-width: 100%;
        /* Swiping up and down still scrolls the page */
        touch-action: pan-y;
      }
      text {
        fill: var(--secondary-text-color);
        font-size: 11px;
        font-variant-numeric: tabular-nums;
      }
      .grid {
        stroke: var(--schlummer-line);
      }
      .curve {
        fill: none;
        stroke: var(--secondary-text-color);
        stroke-width: 1px;
        opacity: 0.7;
      }
      .curve.median {
        stroke-width: 2px;
      }
      .marker {
        stroke: var(--secondary-text-color);
      }
      .line {
        fill: none;
        stroke: var(--schlummer-night);
        stroke-width: 2px;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      circle {
        fill: var(--schlummer-night);
        stroke: var(--ha-card-background, var(--card-background-color, #fff));
        stroke-width: 2px;
      }
      button.list {
        justify-self: start;
        margin-left: -14px;
      }
      li {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        min-height: 52px;
      }
      li strong {
        font-weight: 500;
      }
      li button {
        width: 44px;
        padding: 0;
      }
    `,
  ];
}

customElements.define("schlummer-growth", GrowthSection);
