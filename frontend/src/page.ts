/**
 * The page in the sidebar: all children with their day, their history and their growth.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-31
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { type PropertyValues, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import { DOMAIN, findChildren, todayOf } from "./child-element";
import { ChildSections } from "./child-sections";
import "./details";
import { valueOf } from "./entry-dialog";
import type { TextKey } from "./localize";
import { type Clock, addDays, daysBetween } from "./time";
import type { HomeAssistant, LiveView, Period, ViewEvent } from "./types";

const TABS = {
  today: { label: "pageToday", icon: "mdi:sleep" },
  history: { label: "pageHistory", icon: "mdi:chart-timeline" },
  growth: { label: "pageGrowth", icon: "mdi:human-male-height" },
} as const satisfies Record<string, { label: TextKey; icon: string }>;

type Tab = keyof typeof TABS;

const WEEK = 7;
const SETTINGS_PATH = `/config/integrations/integration/${DOMAIN}`;

const isTab = (value: string | undefined): value is Tab => value !== undefined && value in TABS;

/** Goes to another address of Home Assistant. Going back leaves the page at once. */
function navigate(path: string, replace: boolean): void {
  if (replace) window.history.replaceState(null, "", path);
  else window.history.pushState(null, "", path);
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace } }));
}

export class SchlummerPage extends ChildSections {
  /** Set by Home Assistant if there is no room for the sidebar. */
  @property({ type: Boolean, reflect: true }) narrow = false;
  /** The address: the page, followed by the device of the child and the tab. */
  @property({ attribute: false }) route?: { prefix: string; path: string };

  @state() private family: { device: string; name: string }[] = [];
  /** How many weeks the history is behind. */
  @state() private weeksBack = 0;
  /** The days of an earlier week. The latest one is part of the live view. */
  @state() private earlier: Period | null = null;
  @state() private hasFailed = false;

  private device?: string;
  /** Raised with every request, so late answers of old ones are ignored. */
  private request = 0;

  protected override get childDevice(): string | undefined {
    return this.device;
  }

  protected override get showsGrowth(): boolean {
    return true;
  }

  protected override get needsDetails(): boolean {
    return true;
  }

  protected override get showsDayAside(): boolean {
    return !this.narrow;
  }

  private get tab(): Tab {
    const tab = this.route?.path.split("/")[2];
    return isTab(tab) ? tab : "today";
  }

  // --- Children and address -----------------------------------------------------

  protected override hassChanged(hass: HomeAssistant): void {
    const children = findChildren(hass)
      .map((device) => {
        const entry = hass.devices[device];
        return { device, name: entry?.name_by_user || entry?.name || "" };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
    if (JSON.stringify(children) === JSON.stringify(this.family)) return;
    this.family = children;
    this.chooseChild();
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("route")) this.chooseChild();
  }

  /** Shows the child of the address, or the first one. */
  private chooseChild(): void {
    const wanted = this.route?.path.split("/")[1];
    const child = this.family.find(({ device }) => device === wanted) ?? this.family[0];
    if (child?.device === this.device) return;
    this.device = child?.device;
    this.showWeek(0);
    this.changeChild();
  }

  private pathTo(device: string | undefined, tab: Tab): string {
    return `/${DOMAIN}/${device ?? ""}/${tab}`;
  }

  private readonly follow = (event: MouseEvent): void => {
    // The browser opens a new tab or window on its own
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    navigate((event.currentTarget as HTMLAnchorElement).pathname, true);
  };

  // --- Earlier weeks --------------------------------------------------------------

  /** Returns the first and the last day of the shown week. */
  private week(today: string): [string, string] {
    const last = addDays(today, -WEEK * this.weeksBack);
    return [addDays(last, 1 - WEEK), last];
  }

  private showWeek(weeksBack: number): void {
    this.weeksBack = weeksBack;
    this.earlier = null;
    this.openDay = null;
    void this.loadWeek();
  }

  private showDay(view: LiveView, day: string): void {
    const today = todayOf(view);
    if (!day || day > today || day < view.birth_date) return;
    this.showWeek(Math.floor(daysBetween(day, today) / WEEK));
    this.openDay = day;
  }

  private async loadWeek(): Promise<void> {
    this.request += 1;
    this.hasFailed = false;
    if (this.weeksBack === 0 || !this.view?.available) return;
    const { request } = this;
    const [first, last] = this.week(todayOf(this.view));
    try {
      const period = await this.hassObject?.connection.sendMessagePromise<Period>({
        type: "schlummer/history",
        device_id: this.device,
        first,
        last,
      });
      if (request === this.request) this.earlier = period ?? null;
    } catch {
      if (request === this.request) this.hasFailed = true;
    }
  }

  /** Something may have changed in an earlier week, too. */
  protected override receive(view: ViewEvent): void {
    super.receive(view);
    void this.loadWeek();
  }

  // --- Rendering --------------------------------------------------------------------

  protected override render() {
    const { t, view, clock, tab } = this;
    return html`
      <div class="bar">
        <ha-menu-button .hass=${this.hassObject} .narrow=${this.narrow}></ha-menu-button>
        <h1>Schlummer</h1>
        ${this.device ? this.renderTabs() : nothing}
        <button class="quiet" popovertarget="menu" aria-label=${t("more")}>
          <ha-icon icon="mdi:dots-vertical" aria-hidden="true"></ha-icon>
        </button>
      </div>
      ${this.renderMenu()}
      <main>
        ${this.family.length > 1 ? this.renderChildren() : nothing}
        ${
          !this.device
            ? this.renderMessage(t("noChildren"))
            : !view || !clock
              ? this.renderMessage(t("loading"))
              : !view.available
                ? this.renderMessage(t("unavailable"))
                : this.renderChild(view, clock, tab)
        }
      </main>
    `;
  }

  private renderMessage(text: string) {
    return html`<ha-card><p class="secondary" role="status">${text}</p></ha-card>`;
  }

  private renderTabs() {
    const { t, tab } = this;
    return html`
      <nav class="tabs" aria-label=${t("areas")}>
        ${(Object.keys(TABS) as Tab[]).map(
          (name) => html`
            <a
              href=${this.pathTo(this.device, name)}
              aria-current=${name === tab ? "page" : nothing}
              @click=${this.follow}
            >
              <ha-icon icon=${TABS[name].icon} aria-hidden="true"></ha-icon>
              ${t(TABS[name].label)}
            </a>
          `,
        )}
      </nav>
    `;
  }

  private renderChildren() {
    return html`
      <nav class="children" aria-label=${this.t("children")}>
        ${this.family.map(
          ({ device, name }) => html`
            <a
              href=${this.pathTo(device, this.tab)}
              aria-current=${device === this.device ? "page" : nothing}
              @click=${this.follow}
              >${name}</a
            >
          `,
        )}
      </nav>
    `;
  }

  private renderMenu() {
    const { t, view } = this;
    const item = (icon: string, label: TextKey, action: () => void) => html`
      <button class="quiet" popovertarget="menu" popovertargetaction="hide" @click=${action}>
        <ha-icon icon=${icon} aria-hidden="true"></ha-icon>${t(label)}
      </button>
    `;
    return html`
      <div id="menu" popover>
        ${
          view?.available
            ? [
                item("mdi:download", "export", () => {
                  this.openExport(view);
                }),
                item("mdi:upload", "import", () => {
                  this.openImport();
                }),
              ]
            : nothing
        }
        ${
          this.hassObject?.user?.is_admin
            ? item("mdi:cog", "settings", () => {
                navigate(SETTINGS_PATH, false);
              })
            : nothing
        }
      </div>
    `;
  }

  private renderChild(view: LiveView, clock: Clock, tab: Tab) {
    const period = tab === "history" && this.weeksBack > 0 ? this.earlier : view;
    return html`
      ${view.version === CARD_VERSION ? nothing : this.renderOutdated()} ${this.renderError()}
      ${
        tab === "today"
          ? this.renderTodayTab(view, clock)
          : tab === "history"
            ? this.renderHistoryTab(view, period, clock)
            : html`<ha-card>${this.renderGrowth(view, clock)}</ha-card>`
      }
      ${this.renderDialogs(view, period ?? view, clock, view.name)}
    `;
  }

  private renderTodayTab(view: LiveView, clock: Clock) {
    const { suggestion, wake_up: wakeUp } = view;
    return html`
      <div class="columns">
        <ha-card>
          ${this.renderState(view, clock, view.name)} ${this.renderActions(view, clock)}
          ${this.renderCaregivers(view)} ${view.sound ? this.renderSound(view.sound) : nothing}
        </ha-card>
        <ha-card>
          ${suggestion ? this.renderSuggestion(suggestion, clock) : nothing}
          ${wakeUp ? this.renderWakeUp(wakeUp, clock) : nothing} ${this.renderToday(view)}
          ${this.renderPhases(view, todayOf(view), clock)}
          <div class="center">${this.renderAdd()}</div>
        </ha-card>
      </div>
    `;
  }

  private renderHistoryTab(view: LiveView, period: Period | null, clock: Clock) {
    const { t, weeksBack } = this;
    const today = todayOf(view);
    const [first, last] = this.week(today);
    const chosen =
      period?.days.find(({ day }) => day === this.openDay) ??
      (this.showsDayAside ? period?.days.at(-1) : undefined);
    return html`
      <div class="columns">
        <ha-card>
          <section aria-labelledby="week">
            <div class="week">
              <button
                class="quiet"
                aria-label=${t("earlier")}
                ?disabled=${first <= view.birth_date}
                @click=${() => {
                  this.showWeek(weeksBack + 1);
                }}
              >
                <ha-icon icon="mdi:chevron-left" aria-hidden="true"></ha-icon>
              </button>
              <h2 id="week" aria-live="polite">${clock.period(first, last)}</h2>
              <button
                class="quiet"
                aria-label=${t("later")}
                ?disabled=${weeksBack === 0}
                @click=${() => {
                  this.showWeek(weeksBack - 1);
                }}
              >
                <ha-icon icon="mdi:chevron-right" aria-hidden="true"></ha-icon>
              </button>
            </div>
            ${
              period
                ? this.renderDays(period, clock)
                : html`<p class="secondary" role="status">
                    ${t(this.hasFailed ? "failed" : "loading")}
                  </p>`
            }
          </section>
          <div class="row">
            <label>
              ${t("goToDay")}
              <input
                type="date"
                min=${view.birth_date}
                max=${today}
                .value=${this.openDay ?? last}
                @change=${(event: Event) => {
                  this.showDay(view, valueOf(event));
                }}
              />
            </label>
            ${this.renderAdd()}
          </div>
        </ha-card>
        ${
          this.showsDayAside && period && chosen
            ? html`
                <ha-card>
                  <h2>${clock.longDay(chosen.day)}</h2>
                  <div>${this.renderDetails(period, chosen, clock)}</div>
                </ha-card>
              `
            : nothing
        }
      </div>
    `;
  }

  static override styles = [
    ...ChildSections.styles,
    css`
      :host {
        min-height: 100%;
        background: var(--primary-background-color);
      }
      .bar {
        position: sticky;
        z-index: 2;
        top: 0;
        display: flex;
        align-items: center;
        gap: 4px;
        height: var(--header-height, 56px);
        padding: 0 8px;
        border-bottom: var(--app-header-border-bottom, none);
        background: var(--app-header-background-color, var(--primary-color));
        color: var(--app-header-text-color, var(--text-primary-color, #fff));
      }
      h1 {
        flex: 1;
        margin: 0;
        font-size: 20px;
        font-weight: 400;
      }
      a {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        min-height: 44px;
        color: inherit;
        font-weight: 500;
        text-decoration: none;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }
      .tabs {
        display: flex;
        align-self: stretch;
      }
      .tabs a {
        padding: 0 16px;
        border-bottom: 2px solid transparent;
      }
      .tabs a[aria-current] {
        border-color: currentColor;
      }
      /* Within reach of the thumb, as in the settings of Home Assistant */
      :host([narrow]) .tabs {
        position: fixed;
        right: 0;
        bottom: 0;
        left: 0;
        padding-bottom: var(--safe-area-inset-bottom, 0px);
        border-top: 1px solid var(--schlummer-line);
        background: var(--card-background-color, #fff);
        color: var(--secondary-text-color);
      }
      :host([narrow]) .tabs a {
        flex: 1;
        flex-direction: column;
        gap: 2px;
        min-height: 60px;
        padding: 0;
        border: 0;
        font-size: 12px;
      }
      :host([narrow]) .tabs a[aria-current] {
        color: var(--primary-text-color);
        box-shadow: inset 0 3px var(--primary-color);
      }
      main {
        display: grid;
        gap: 12px;
        max-width: 1080px;
        margin: 0 auto;
        padding: 16px;
      }
      :host([narrow]) main {
        padding: 8px 8px calc(80px + var(--safe-area-inset-bottom, 0px));
      }
      .children {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .children a {
        padding: 8px 18px;
        border: 1px solid transparent;
        border-radius: 22px;
        background: var(--schlummer-soft);
      }
      .children a[aria-current] {
        border-color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 22%, transparent);
      }
      .columns {
        display: grid;
        align-items: start;
        gap: 12px;
      }
      :host(:not([narrow])) .columns {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      ha-card h2 {
        color: inherit;
      }
      .center {
        text-align: center;
      }
      .week {
        display: grid;
        grid-template-columns: 44px 1fr 44px;
        align-items: center;
        text-align: center;
      }
      .week button {
        padding: 0;
      }
      button:disabled {
        opacity: 0.35;
        cursor: default;
      }
      label {
        display: grid;
        gap: 4px;
        color: var(--secondary-text-color);
        font-size: 12px;
      }
      input {
        min-height: 44px;
        padding: 8px 12px;
        border: 1px solid var(--schlummer-line);
        border-radius: 10px;
        background: var(--card-background-color, #fff);
        color: var(--primary-text-color);
        color-scheme: light;
        font: inherit;
        font-size: 16px;
        /* Safari on the iPhone makes it wider than its content otherwise */
        appearance: none;
      }
      :host([dark]) input {
        color-scheme: dark;
      }
      #menu {
        inset: calc(var(--safe-area-inset-top, 0px) + 4px) 8px auto auto;
        margin: 0;
        padding: 8px 0;
        border: 1px solid var(--schlummer-line);
        border-radius: 12px;
        background: var(--card-background-color, #fff);
        color: inherit;
        box-shadow: 0 4px 16px rgb(0 0 0 / 30%);
      }
      #menu:popover-open {
        display: grid;
      }
      #menu button {
        justify-content: flex-start;
        padding: 8px 20px;
        border-radius: 0;
      }
    `,
  ];
}

customElements.define("schlummer-page", SchlummerPage);
