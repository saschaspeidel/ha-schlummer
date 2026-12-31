/**
 * Made-up data for the tests.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { vi } from "vitest";

import { Clock } from "../src/time";
import type { HomeAssistant, LiveView, Measurement, SleepPhase, ViewEvent } from "../src/types";

export const config = { time_zone: "Europe/Berlin" };
export const locale = { language: "en", time_format: "24" as const };
export const clock = new Clock({ config, locale });

export function makePhase(changes: Partial<SleepPhase> = {}): SleepPhase {
  return {
    id: "p1",
    type: "nap",
    start: "2026-12-02T09:00:20+00:00",
    end: "2026-12-02T10:30:40+00:00",
    laid_down: null,
    interruptions: [],
    note: null,
    location: null,
    caregiver_id: null,
    caregiver_label: null,
    revision: 1,
    day: "2026-12-02",
    ...changes,
  };
}

export function makeMeasurement(changes: Partial<Measurement> = {}): Measurement {
  return {
    id: "m1",
    day: "2026-09-01",
    weight: 7.3,
    height: 65.7,
    weight_percentile: 50,
    height_percentile: 48,
    revision: 1,
    ...changes,
  };
}

export function makeView(changes: Partial<LiveView> = {}): LiveView {
  return {
    available: true,
    version: "test",
    name: "Kind A",
    now: "2026-12-02T12:00:00+00:00",
    current: null,
    since: "2026-12-02T10:30:40+00:00",
    settling: null,
    suggestion: null,
    wake_up: null,
    sound: null,
    interruption_minutes: 5,
    caregivers: [
      { id: "c1", label: "Mama" },
      { id: "c2", label: "Oma" },
    ],
    preselected_caregiver: "c1",
    birth_date: "2026-03-01",
    percentiles: true,
    measurements: [],
    days: [{ day: "2026-12-02", night: null, naps: 1, nap_sleep: 5420, awake: null }],
    sleeps: [makePhase()],
    ...changes,
  };
}

/** A hass object that records the actions and lets a test send views. */
export function makeHass(language = "en") {
  const listeners: ((view: ViewEvent) => void)[] = [];
  const ready = new Set<() => void>();
  const unsubscribe = vi.fn(() => Promise.resolve());
  const callService = vi.fn<HomeAssistant["callService"]>(() => Promise.resolve());
  const subscribeMessage = vi.fn((listener: (view: ViewEvent) => void) => {
    listeners.push(listener);
    return Promise.resolve(unsubscribe);
  });
  const sendMessagePromise = vi.fn<(message: Record<string, unknown>) => Promise<unknown>>(() =>
    Promise.resolve(null),
  );
  const fetchWithAuth = vi.fn<HomeAssistant["fetchWithAuth"]>();
  const hass = {
    fetchWithAuth,
    connection: {
      sendMessagePromise,
      subscribeMessage,
      addEventListener: (_: string, listener: () => void) => ready.add(listener),
      removeEventListener: (_: string, listener: () => void) => ready.delete(listener),
    },
    connected: true,
    language,
    locale: { ...locale, language },
    config,
    themes: { darkMode: true },
    entities: {
      "sensor.a": { platform: "schlummer", device_id: "d1" },
      "light.b": { platform: "hue", device_id: "d2" },
    },
    devices: {
      d1: { name: "Kind A", name_by_user: null },
      d2: { name: "Lamp", name_by_user: null },
      d3: { name: "Child 3", name_by_user: "Kind B" },
    },
    panels: { schlummer: { config: { _panel_custom: { name: "schlummer-page" } } } },
    user: { is_admin: true },
    localize: (key: string) => `[${key}]`,
    loadBackendTranslation: () => Promise.resolve(),
    callService,
  } as unknown as HomeAssistant;
  return {
    hass,
    callService,
    fetchWithAuth,
    sendMessagePromise,
    subscribeMessage,
    unsubscribe,
    send: (view: ViewEvent) => listeners.at(-1)?.(view),
    reconnect: () => {
      ready.forEach((listener) => {
        listener();
      });
    },
  };
}
