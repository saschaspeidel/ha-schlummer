/**
 * The sections of one child, which the card and the page put together.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-31
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { css, html, nothing, svg } from "lit";

import { ChildElement, todayOf } from "./child-element";
import { ageOn } from "./growth";
import type { TextKey } from "./localize";
import { type Segment, netSeconds, segmentsOfDay } from "./sleep";
import { sharedStyles } from "./styles";
import { type Clock, MINUTE, formatDuration, formatShort } from "./time";
import type {
  DaySummary,
  LiveView,
  Period,
  SleepPhase,
  Sound,
  Suggestion,
  WakeForecast,
} from "./types";

/** Share of a day that a bar in the timeline has at least, about two pixels on a phone. */
const SHORTEST_BAR = 0.01;
/** A smaller change of the forecast is not worth mentioning, in milliseconds. */
const FORECAST_TOLERANCE = 5 * 60_000;
/** Durations of an interruption that need a single tap, in minutes. */
const QUICK_MINUTES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
/** Durations of the sound that need a single tap, in minutes. */
const SOUND_MINUTES = [15, 30, 60, 90];

export abstract class ChildSections extends ChildElement {
  protected renderOutdated() {
    return html`
      <div class="alert" role="alert">
        <span>${this.t("outdated")}</span>
        <button @click=${() => window.location.reload()}>${this.t("reload")}</button>
      </div>
    `;
  }

  /** Years only from the first birthday on. Weeks and days as long as they matter. */
  protected renderAge(view: LiveView, clock: Clock) {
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

  protected renderState(view: LiveView, clock: Clock, name: unknown, showsAge = true) {
    const { t, now } = this;
    const { current, settling, since: lastChange } = view;
    // Putting to bed has a clock of its own, which matters more at that time
    const since = settling?.since ?? lastChange;
    const [icon, state] = current
      ? (["mdi:sleep", "asleep"] as const)
      : settling
        ? (["mdi:bed-clock", "settling"] as const)
        : (["mdi:white-balance-sunny", "awake"] as const);
    const count = current?.interruptions.length ?? 0;
    return html`
      <header>
        <h2>${name}</h2>
        ${showsAge ? this.renderAge(view, clock) : nothing}
        <div class="state">
          <ha-icon icon=${icon} aria-hidden="true"></ha-icon>
          <span class="name" role="status">${t(state)}</span>
          ${
            since
              ? html`<span class="time">${formatDuration((now - Date.parse(since)) / 1000)}</span>`
              : nothing
          }
        </div>
        <p class="secondary">
          ${since ? t("since", { time: clock.time(since) }) : t("noData")}
          ${
            settling && lastChange
              ? html`· ${t("awakeSince", { time: clock.time(lastChange) })}`
              : nothing
          }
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

  protected renderActions(view: LiveView, clock: Clock) {
    const { t } = this;
    const { current } = view;
    if (!current) {
      return html`
        <div class="pair">
          ${
            view.settling
              ? html`
                  <button class="big" @click=${() => this.tap("cancel_settling")}>
                    <ha-icon icon="mdi:close-circle-outline" aria-hidden="true"></ha-icon>
                    ${t("cancelSettling")}
                  </button>
                `
              : html`
                  <button class="big" @click=${() => this.begin("lay_down")}>
                    <ha-icon icon="mdi:bed-outline" aria-hidden="true"></ha-icon>${t("layDown")}
                  </button>
                `
          }
          <button class="big primary" @click=${() => this.begin("start_sleep")}>
            <ha-icon icon="mdi:sleep" aria-hidden="true"></ha-icon>${t("sleepStarted")}
          </button>
        </div>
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

  protected renderLastInterruption(phase: SleepPhase, id: string, clock: Clock) {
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
                ${(Math.round(choice * 10) / 10).toLocaleString(this.hassObject?.locale.language)}
              </button>
            `,
          )}
        </div>
      </section>
    `;
  }

  protected renderCaregivers(view: LiveView) {
    const { t } = this;
    if (view.caregivers.length === 0) return nothing;
    const { current, settling } = view;
    const selected = current
      ? current.caregiver_id
      : settling?.is_decided
        ? settling.caregiver_id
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

  protected renderSound(sound: Sound) {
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
            <p>
              ${
                remaining <= 0
                  ? t("soundStopping")
                  : sound.until_wake
                    ? t("soundUntilWake")
                    : t("soundRemaining", { duration })
              }
            </p>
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

  protected renderSuggestion(suggestion: Suggestion, clock: Clock) {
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

  protected renderWakeUp(wakeUp: WakeForecast, clock: Clock) {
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

  protected renderToday(view: LiveView) {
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

  protected renderAdd() {
    return html`
      <button class="quiet" @click=${() => this.openDialog(null)}>
        <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>${this.t("add")}
      </button>
    `;
  }

  protected renderHistory(view: LiveView, clock: Clock) {
    return html`
      <section aria-labelledby="history">
        <div class="row">
          <h3 id="history">${this.t("history")}</h3>
          ${this.renderAdd()}
        </div>
        ${this.renderDays(view, clock)}
      </section>
    `;
  }

  /** The days as a timeline, the latest one first. */
  protected renderDays(period: Period, clock: Clock) {
    const { t } = this;
    return html`
      <div class="legend secondary" aria-hidden="true">
        <span><i class="night"></i>${t("night")}</span>
        <span><i class="nap"></i>${t("nap")}</span>
        <span><i class="gap"></i>${t("interruption")}</span>
      </div>
      <div class="axis secondary" aria-hidden="true">
        ${[0, 6, 12, 18, 24].map((hour) => html`<span>${hour}</span>`)}
      </div>
      <ul>
        ${[...period.days].reverse().map((day) => this.renderDay(period, day, clock))}
      </ul>
    `;
  }

  /** The entries of the chosen day are shown below it, or next to the list. */
  protected get showsDayAside(): boolean {
    return false;
  }

  /** Returns the total sleep of a day in seconds, and all values as text. */
  private summaryOf(day: DaySummary): { total: number; summary: string } {
    const { t } = this;
    const total = (day.night?.net_sleep ?? 0) + day.nap_sleep;
    const summary =
      total > 0
        ? t(day.naps === 1 ? "daySummaryOne" : "daySummary", {
            night: day.night ? formatShort(day.night.net_sleep) : "–",
            count: day.naps,
            naps: day.naps ? formatShort(day.nap_sleep) : "",
          }).trim()
        : t("noSleep");
    return { total, summary };
  }

  private renderDay(period: Period, day: DaySummary, clock: Clock) {
    const isOpen = this.openDay === day.day;
    const segments = segmentsOfDay(period.sleeps, day.day, clock, this.now);
    const { total, summary } = this.summaryOf(day);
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
          isOpen && !this.showsDayAside
            ? html`<div class="details">${this.renderDetails(period, day, clock)}</div>`
            : nothing
        }
      </li>
    `;
  }

  /** The values and the entries of a day. */
  protected renderDetails(period: Period, day: DaySummary, clock: Clock) {
    return html`
      <p class="secondary">${this.summaryOf(day).summary}</p>
      ${this.renderPhases(period, day.day, clock)}
    `;
  }

  protected renderPhases(period: Period, day: string, clock: Clock) {
    const segments = segmentsOfDay(period.sleeps, day, clock, this.now);
    return html`
      <ul>
        ${segments.map(({ phase }) => this.renderPhase(phase, clock))}
      </ul>
    `;
  }

  /** The list of the day below has the same values as text. */
  protected renderTimeline(segments: Segment[], clock: Clock) {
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

  protected describe(phase: SleepPhase, clock: Clock): string {
    const end = phase.end ? clock.time(phase.end) : this.t("ongoing");
    return `${this.t(phase.type)} ${clock.time(phase.start)} – ${end}`;
  }

  protected renderPhase(phase: SleepPhase, clock: Clock) {
    const { t } = this;
    const count = phase.interruptions.length;
    const details = [
      t("net", { duration: formatDuration(netSeconds(phase, this.now)) }),
      count === 0
        ? null
        : count === 1
          ? t("interruptionCountOne")
          : t("interruptionCount", { count }),
      phase.laid_down &&
        t("settled", {
          duration: formatDuration((Date.parse(phase.start) - Date.parse(phase.laid_down)) / 1000),
        }),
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

  protected renderError() {
    if (!this.error) return nothing;
    return html`
      <div class="alert" role="alert">
        <span>${this.error}</span>
        <button
          class="quiet"
          aria-label=${this.t("close")}
          @click=${() => {
            this.error = null;
          }}
        >
          <ha-icon icon="mdi:close" aria-hidden="true"></ha-icon>
        </button>
      </div>
    `;
  }

  protected renderGrowth(view: LiveView, clock: Clock) {
    const { t } = this;
    return html`
      <schlummer-growth
        .t=${t}
        .clock=${clock}
        .view=${view}
        .today=${todayOf(view)}
        .curves=${this.curves}
        .edit=${this.editMeasurement}
        .dark=${this.dark}
      ></schlummer-growth>
    `;
  }

  protected renderFiles(view: LiveView) {
    const { t } = this;
    return html`
      <div class="files">
        <button class="quiet" @click=${() => this.openExport(view)}>
          <ha-icon icon="mdi:download" aria-hidden="true"></ha-icon>${t("export")}
        </button>
        <button class="quiet" @click=${() => this.openImport()}>
          <ha-icon icon="mdi:upload" aria-hidden="true"></ha-icon>${t("import")}
        </button>
      </div>
    `;
  }

  /** The dialogs. An entry can only be edited if it belongs to the period. */
  protected renderDialogs(view: LiveView, period: Period, clock: Clock, name: string) {
    const { t } = this;
    return html`
      <schlummer-sleep-dialog
        .t=${t}
        .clock=${clock}
        .run=${this.run}
        .caregivers=${view.caregivers}
        .interruptionMinutes=${view.interruption_minutes}
        .latest=${period.sleeps.find((phase) => phase.id === this.editedId)}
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
        .child=${name}
        .dark=${this.dark}
      ></schlummer-import-dialog>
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
