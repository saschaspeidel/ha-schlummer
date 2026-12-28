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
}

/** The sound to fall asleep to. It is playing if there is an end. */
export interface Sound {
  ends_at: string | null;
  minutes: number;
  /** Why it did not start, as a translation key of the integration. */
  error: string | null;
}

export interface Caregiver {
  id: string;
  label: string;
}

/** The live view, sent after every change and once a minute. */
export interface LiveView {
  available: true;
  version: string;
  name: string;
  now: string;
  current: SleepPhase | null;
  since: string | null;
  suggestion: Suggestion | null;
  /** Null if no sound is set up. */
  sound: Sound | null;
  interruption_minutes: number;
  caregivers: Caregiver[];
  preselected_caregiver: string | null;
  days: DaySummary[];
  sleeps: SleepPhase[];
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
}

/** The part of the frontend's connection the card uses. */
export interface Connection {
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
  localize(key: string): string;
  loadBackendTranslation(category: string, integration: string): Promise<unknown>;
  callService(
    domain: string,
    service: string,
    data: Record<string, unknown>,
    target?: undefined,
    notifyOnError?: boolean,
  ): Promise<unknown>;
}
