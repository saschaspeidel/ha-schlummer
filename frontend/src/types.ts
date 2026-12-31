/**
 * Types of the data the card exchanges with Home Assistant.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */

export type SleepType = "nap" | "night";

export const LOCATIONS = ["bed", "stroller", "car", "carrier", "other"] as const;
export type SleepLocation = (typeof LOCATIONS)[number];

/** An interruption. The duration is in seconds. */
export interface Interruption {
  id: string;
  at: string;
  duration: number;
}

export interface SleepPhase {
  id: string;
  type: SleepType;
  start: string;
  end: string | null;
  /** When somebody began to put the child to bed, if that was recorded. */
  laid_down: string | null;
  interruptions: Interruption[];
  note: string | null;
  location: SleepLocation | null;
  caregiver_id: string | null;
  caregiver_label: string | null;
  revision: number;
  /** The day the phase counts for. Night sleep counts for the next morning. */
  day: string;
}

/** All durations are in seconds. */
export interface NightSummary {
  start: string;
  end: string | null;
  net_sleep: number;
  awake: number;
  interruptions: number;
}

export interface DaySummary {
  day: string;
  night: NightSummary | null;
  naps: number;
  nap_sleep: number;
  awake: number | null;
}

export interface Suggestion {
  type: SleepType;
  earliest: string;
  suggested: string;
  latest: string;
  bedtime: string | null;
  /** Habits of the last days, own wake window, or guide values for the age. */
  basis: "habits" | "own" | "age";
}

/** When a sleeping child probably wakes up. */
export interface WakeForecast {
  earliest: string;
  expected: string;
  latest: string;
  /** What was expected when the child fell asleep. */
  original: string;
}

/** Somebody is putting the child to bed. It still counts as awake. */
export interface Settling {
  since: string;
  caregiver_id: string | null;
  /** False if nobody has said who it is. */
  is_decided: boolean;
}

/** The sound to fall asleep to. It is playing if there is an end. */
export interface Sound {
  ends_at: string | null;
  /** True if it lasts until the child gets up. The end is only a safeguard then. */
  until_wake: boolean;
  minutes: number;
  /** Why it did not start, as a translation key of the integration. */
  error: string | null;
}

export interface Caregiver {
  id: string;
  label: string;
}

export type GrowthKind = "weight" | "height";

/** Weight in kilograms and height in centimeters of a day. */
export interface Measurement {
  id: string;
  day: string;
  weight: number | null;
  height: number | null;
  /** Null without a value, without the sex or outside of the WHO tables. */
  weight_percentile: number | null;
  height_percentile: number | null;
  revision: number;
}

/** The lines of the WHO percentiles. The values have the order of the percentiles. */
export interface GrowthCurves {
  percentiles: number[];
  weight: { day: string; values: number[] }[];
  height: { day: string; values: number[] }[];
}

/** What an import adds, or would add. */
export interface ImportResult {
  sleeps: number;
  measurements: number;
  known: number;
  skipped: number;
  /** The first of the skipped rows, with the translation key of the reason. */
  problems: { line: number; key: string }[];
}

/** Summaries of some days, and all sleep phases that belong to them. */
export interface Period {
  days: DaySummary[];
  sleeps: SleepPhase[];
}

/** The live view, sent after every change and once a minute. */
export interface LiveView extends Period {
  available: true;
  version: string;
  name: string;
  now: string;
  current: SleepPhase | null;
  since: string | null;
  settling: Settling | null;
  suggestion: Suggestion | null;
  /** Only while the child is asleep and enough sleep is recorded. */
  wake_up: WakeForecast | null;
  /** Null if no sound is set up. */
  sound: Sound | null;
  interruption_minutes: number;
  caregivers: Caregiver[];
  preselected_caregiver: string | null;
  birth_date: string;
  /** False if the sex is not set. */
  percentiles: boolean;
  measurements: Measurement[];
}

export type ViewEvent = LiveView | { available: false };

/** Options of the card. A missing option means that the section is visible. */
export interface CardConfig {
  type: string;
  device_id?: string;
  name?: string;
  show_actions?: boolean;
  show_caregiver?: boolean;
  show_sound?: boolean;
  show_suggestion?: boolean;
  show_today?: boolean;
  show_history?: boolean;
  show_age?: boolean;
  show_growth?: boolean;
  show_export?: boolean;
}

/** The part of the frontend's connection the card uses. */
export interface Connection {
  sendMessagePromise<T>(message: Record<string, unknown>): Promise<T>;
  subscribeMessage<T>(
    callback: (message: T) => void,
    message: Record<string, unknown>,
    options?: { resubscribe?: boolean },
  ): Promise<() => Promise<void>>;
  addEventListener(event: "ready" | "disconnected", listener: () => void): void;
  removeEventListener(event: "ready" | "disconnected", listener: () => void): void;
}

/** The part of the frontend's hass object the card uses. */
export interface HomeAssistant {
  connection: Connection;
  connected: boolean;
  language: string;
  locale: { language: string; time_format: "language" | "system" | "12" | "24" };
  config: { time_zone: string };
  themes: { darkMode: boolean };
  entities: Record<string, { platform?: string; device_id?: string } | undefined>;
  devices: Record<string, { name?: string | null; name_by_user?: string | null } | undefined>;
  /** The pages in the sidebar by address. Custom ones tell the name of their element. */
  panels?: Record<string, { config?: { _panel_custom?: { name?: string } } | null } | undefined>;
  user?: { is_admin: boolean };
  localize(key: string): string;
  loadBackendTranslation(category: string, integration: string): Promise<unknown>;
  fetchWithAuth(path: string, init?: RequestInit): Promise<Response>;
  callService(
    domain: string,
    service: string,
    data: Record<string, unknown>,
    target?: undefined,
    notifyOnError?: boolean,
  ): Promise<unknown>;
}
