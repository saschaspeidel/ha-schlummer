/**
 * The Schlummer card: one child, its current state, the next sleep and the last week.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { css, html, nothing } from "lit";
import { state } from "lit/decorators.js";

import { DOMAIN, findChildren } from "./child-element";
import { ChildSections } from "./child-sections";
import { type TextKey, createTranslate } from "./localize";
import { followLink } from "./navigate";
import type { CardConfig, HomeAssistant } from "./types";

const CARD_TAG = "schlummer-card";
const PAGE_TAG = "schlummer-page";
const DOCUMENTATION = "https://github.com/saschaspeidel/ha-schlummer";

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

/**
 * A new card only has what is needed on a dashboard, the page has the rest. A section that a
 * configuration does not mention is shown, so the cards of earlier versions stay as they are.
 */
const COMPACT = {
  show_age: false,
  show_actions: true,
  show_caregiver: false,
  show_sound: false,
  show_suggestion: true,
  show_today: false,
  show_history: false,
  show_growth: false,
  show_export: false,
} as const satisfies Record<keyof typeof SECTIONS, boolean>;

export class SchlummerCard extends ChildSections {
  @state() private config?: CardConfig;

  // --- Interface to the dashboard ---------------------------------------------

  static getStubConfig(hass: HomeAssistant): Partial<CardConfig> {
    const [child] = findChildren(hass);
    return child ? { device_id: child, ...COMPACT } : { ...COMPACT };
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
      this.changeChild();
    }
  }

  getCardSize(): number {
    return 4 + (this.shows("show_history") ? 5 : 0) + (this.shows("show_growth") ? 7 : 0);
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  protected override get childDevice(): string | undefined {
    return this.config?.device_id;
  }

  protected override get showsGrowth(): boolean {
    return this.shows("show_growth");
  }

  protected override get needsDetails(): boolean {
    return this.showsGrowth || this.shows("show_history") || this.shows("show_export");
  }

  private shows(section: keyof typeof SECTIONS): boolean {
    return this.config?.[section] !== false;
  }

  static override styles = [
    ...ChildSections.styles,
    css`
      /* Large enough for a finger, without moving what is around it */
      .page {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
        margin: -12px 0;
        color: inherit;
        text-decoration: none;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }
      .page ha-icon {
        --mdc-icon-size: 20px;
      }
    `,
  ];

  // --- Rendering --------------------------------------------------------------

  protected override render() {
    const { t, view, clock } = this;
    if (!this.config?.device_id) return this.renderMessage(t("selectChild"));
    if (!view || !clock) return this.renderMessage(t("loading"));
    if (!view.available) return this.renderMessage(t("unavailable"));
    const name = this.config.name || view.name;
    const { suggestion, wake_up: wakeUp } = view;
    const showsNext = this.shows("show_suggestion");
    return html`
      <ha-card>
        ${view.version === CARD_VERSION ? nothing : this.renderOutdated()}
        ${this.renderState(view, clock, this.renderName(name), this.shows("show_age"))}
        ${this.shows("show_actions") ? this.renderActions(view, clock) : nothing}
        ${this.renderError()}
        ${this.shows("show_caregiver") ? this.renderCaregivers(view) : nothing}
        ${this.shows("show_sound") && view.sound ? this.renderSound(view.sound) : nothing}
        ${showsNext && suggestion && !view.settling ? this.renderSuggestion(suggestion, clock) : nothing}
        ${showsNext && wakeUp ? this.renderWakeUp(wakeUp, clock) : nothing}
        ${this.shows("show_today") ? this.renderToday(view) : nothing}
        ${this.shows("show_history") ? this.renderHistory(view, clock) : nothing}
        ${this.showsGrowth ? this.renderGrowth(view, clock) : nothing}
        ${this.shows("show_export") ? this.renderFiles(view) : nothing}
      </ha-card>
      ${this.needsDetails ? this.renderDialogs(view, view, clock, name) : nothing}
    `;
  }

  /** The name opens the page at this child, unless the page is missing. */
  private renderName(name: string) {
    const page = this.hassObject?.panels?.[DOMAIN]?.config?._panel_custom?.name;
    if (page !== PAGE_TAG) return name;
    return html`
      <a
        class="page"
        href=${`/${DOMAIN}/${this.config?.device_id ?? ""}/today`}
        @click=${(event: MouseEvent) => {
          followLink(event, false);
        }}
        >${name}<ha-icon icon="mdi:chevron-right" aria-hidden="true"></ha-icon
      ></a>
    `;
  }

  private renderMessage(text: string) {
    return html`<ha-card><p class="secondary" role="status">${text}</p></ha-card>`;
  }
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
    return {
      config: { type: `custom:${CARD_TAG}`, device_id: entity.device_id, ...COMPACT },
    };
  },
});
