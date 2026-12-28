/**
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SchlummerCard } from "../src/card";
import type { SleepDialog } from "../src/dialog";
import type { CardConfig, SleepPhase } from "../src/types";
import { makeHass, makePhase, makeView } from "./helpers";

const NOW = new Date("2026-12-02T12:00:00Z");

let mock: ReturnType<typeof makeHass>;
let card: SchlummerCard;

/** Waits until all promises and renderings are done. */
async function settle(): Promise<void> {
  await vi.advanceTimersByTimeAsync(0);
  await card.updateComplete;
}

async function show(options: Partial<CardConfig> = {}, language = "en"): Promise<void> {
  mock = makeHass(language);
  card = document.createElement("schlummer-card") as SchlummerCard;
  card.setConfig({ type: "custom:schlummer-card", device_id: "d1", ...options });
  card.hass = mock.hass;
  document.body.append(card);
  await settle();
}

const text = (root: ParentNode | null = card.shadowRoot): string =>
  (root?.textContent ?? "").replace(/\s+/g, " ");

function button(label: string, root: ParentNode | null = card.shadowRoot): HTMLButtonElement {
  const found = [...(root?.querySelectorAll("button") ?? [])].find((item) =>
    `${item.getAttribute("aria-label") ?? ""} ${text(item)}`.includes(label),
  );
  if (!found) throw new Error(`No button "${label}"`);
  return found;
}

const running = (changes: Partial<SleepPhase> = {}): SleepPhase =>
  makePhase({ id: "p2", start: "2026-12-02T11:00:00+00:00", end: null, ...changes });

async function showSleeping(changes: Partial<SleepPhase> = {}): Promise<void> {
  const current = running(changes);
  mock.send(makeView({ current, since: current.start, sleeps: [makePhase(), current] }));
  await settle();
}

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
});

afterEach(() => {
  card.remove();
  vi.useRealTimers();
});

describe("state", () => {
  it("shows how long the child is awake, and counts on", async () => {
    await show();
    mock.send(makeView());
    await settle();
    expect(text()).toContain("Awake 1 h 29 min");
    await vi.advanceTimersByTimeAsync(60_000);
    await settle();
    expect(text()).toContain("Awake 1 h 30 min");
  });

  it("shows the next sleep with the remaining time", async () => {
    await show({}, "de");
    const suggestion = {
      type: "nap" as const,
      earliest: "2026-12-02T12:20:00+00:00",
      suggested: "2026-12-02T12:35:00+00:00",
      latest: "2026-12-02T13:00:00+00:00",
      bedtime: "2026-12-02T18:30:00+00:00",
    };
    mock.send(makeView({ suggestion }));
    await settle();
    expect(text()).toContain("Nickerchen in 35 min gegen 13:35");
    expect(text()).toContain("Möglich von 13:20 bis 14:00 · Bettzeit gegen 19:30");
    expect(text()).toContain("kein medizinischer Rat");
    await vi.advanceTimersByTimeAsync(45 * 60_000);
    await settle();
    expect(text()).toContain("seit 10 min fällig");
  });

  it("hides sections", async () => {
    await show({ show_history: false, show_today: false, show_caregiver: false });
    mock.send(makeView());
    await settle();
    expect(text()).not.toMatch(/Last 7 days|Today|Mama/);
    expect(text()).toContain("Fell asleep");
  });

  it("tells about an outdated card and a missing child", async () => {
    await show();
    mock.send(makeView({ version: "other" }));
    await settle();
    expect(text()).toContain("This card is outdated");
    mock.send({ available: false });
    await settle();
    expect(text()).toContain("not running");
  });
});

describe("recording", () => {
  it("starts with the preselected or the chosen caregiver", async () => {
    await show();
    mock.send(makeView());
    await settle();
    expect(button("Mama").getAttribute("aria-pressed")).toBe("true");
    button("Fell asleep").click();
    await settle();
    button("Oma").click();
    await settle();
    button("Fell asleep").click();
    await settle();
    const calls = mock.callService.mock.calls.map((call) => call.slice(1, 3));
    expect(calls).toEqual([
      ["start_sleep", { device_id: "d1" }],
      ["start_sleep", { device_id: "d1", caregiver: "c2" }],
    ]);
  });

  it("ignores further taps until the first one is done", async () => {
    await show();
    await showSleeping();
    let finish = (): void => undefined;
    mock.callService.mockReturnValueOnce(new Promise<void>((resolve) => (finish = resolve)));
    button("Interruption").click();
    button("Interruption").click();
    expect(mock.callService).toHaveBeenCalledTimes(1);
    finish();
    await settle();
    button("Got up").click();
    expect(mock.callService).toHaveBeenCalledTimes(2);
  });

  it("changes or removes the last interruption with one tap", async () => {
    await show();
    await showSleeping({
      revision: 4,
      interruptions: [
        { id: "i1", at: "2026-12-02T11:20:00+00:00", duration: 90 },
        { id: "i2", at: "2026-12-02T11:40:00+00:00", duration: 300 },
      ],
    });
    expect(text()).toContain("53 min net · 2 interruptions");
    button("15 minutes").click();
    await settle();
    expect(mock.callService.mock.calls[0]?.slice(1, 3)).toEqual([
      "update_sleep",
      {
        device_id: "d1",
        sleep_id: "p2",
        revision: 4,
        interruptions: [
          { id: "i1", at: "2026-12-02T11:20:00+00:00", duration: 1.5 },
          { id: "i2", at: "2026-12-02T11:40:00+00:00", duration: 15 },
        ],
      },
    ]);
    button("Undo").click();
    expect(mock.callService.mock.calls[1]?.slice(1, 3)).toEqual([
      "undo_interruption",
      { device_id: "d1", interruption_id: "i2" },
    ]);
  });

  it("shows the reason if an action fails", async () => {
    await show();
    mock.send(makeView());
    await settle();
    mock.callService.mockRejectedValueOnce({ translation_key: "conflict" });
    button("Fell asleep").click();
    await settle();
    expect(text(card.shadowRoot?.querySelector("[role=alert]"))).toContain(
      "[component.schlummer.exceptions.conflict.message]",
    );
    mock.callService.mockRejectedValueOnce(new Error("Connection lost"));
    button("Fell asleep").click();
    await settle();
    expect(text()).toContain("That did not work");
  });
});

describe("sound", () => {
  const showSound = async (endsAt: string | null, error: string | null = null): Promise<void> => {
    await show();
    mock.send(makeView({ sound: { ends_at: endsAt, minutes: 45, error } }));
    await settle();
  };

  it("starts with one tap and tells why it did not work", async () => {
    await showSound(null, "sound_player_unavailable");
    expect(text()).toContain("exceptions.sound_player_unavailable.message");
    button("Start for 45").click();
    expect(mock.callService.mock.calls[0]?.slice(1, 3)).toEqual([
      "start_sound",
      { device_id: "d1" },
    ]);
  });

  it("shows the timer, changes it and stops", async () => {
    await showSound("2026-12-02T12:29:30+00:00");
    expect(text()).toContain("30 min left");
    button("60 minutes").click();
    await settle();
    button("Stop").click();
    expect(mock.callService.mock.calls.map((call) => call.slice(1, 3))).toEqual([
      ["start_sound", { device_id: "d1", duration: 60 }],
      ["stop_sound", { device_id: "d1" }],
    ]);
  });

  it("is hidden without a sound", async () => {
    await show();
    mock.send(makeView());
    await settle();
    expect(text()).not.toContain("Sound");
  });
});

describe("dialog", () => {
  const dialog = (): SleepDialog => {
    const found = card.shadowRoot?.querySelector<SleepDialog>("schlummer-sleep-dialog");
    if (!found) throw new Error("No dialog");
    return found;
  };
  const field = (name: string): HTMLInputElement => {
    const found = dialog().shadowRoot?.querySelector<HTMLInputElement>(`[name=${name}]`);
    if (!found) throw new Error(`No field ${name}`);
    return found;
  };
  const fill = async (name: string, value: string): Promise<void> => {
    field(name).value = value;
    field(name).dispatchEvent(new Event(name === "note" ? "input" : "change"));
    await settle();
  };
  const press = async (label: string): Promise<void> => {
    button(label, dialog().shadowRoot).click();
    await settle();
    await dialog().updateComplete;
  };
  const edit = async (): Promise<void> => {
    await show();
    mock.send(makeView());
    await settle();
    button("Wednesday").click();
    await settle();
    button("Edit").click();
    await settle();
  };

  it("adds a sleep phase", async () => {
    await show();
    mock.send(makeView());
    await settle();
    button("Add sleep").click();
    await settle();
    expect(field("end").value).toBe("2026-12-02T13:00");
    await fill("start", "2026-12-02T12:15");
    await press("Save");
    expect(mock.callService.mock.calls[0]?.slice(1, 3)).toEqual([
      "create_sleep",
      { device_id: "d1", start: "2026-12-02T12:15", end: "2026-12-02T13:00", caregiver: "c1" },
    ]);
  });

  it("saves changes with the revision the user has seen", async () => {
    await edit();
    await fill("note", "Loud neighbors");
    await press("Save");
    expect(mock.callService.mock.calls[0]?.slice(1, 3)).toEqual([
      "update_sleep",
      { device_id: "d1", sleep_id: "p1", revision: 1, note: "Loud neighbors" },
    ]);
  });

  it("stays open and shows the reason if saving fails", async () => {
    await edit();
    await fill("end", "2026-12-02T09:00");
    mock.callService.mockRejectedValueOnce({ translation_key: "end_before_start" });
    await press("Save");
    expect(text(dialog().shadowRoot)).toContain("exceptions.end_before_start.message");
    expect(field("end").value).toBe("2026-12-02T09:00");
  });

  it("deletes only after a confirmation", async () => {
    await edit();
    await press("Delete");
    expect(mock.callService).not.toHaveBeenCalled();
    expect(text(dialog().shadowRoot)).toContain("Delete this sleep for good?");
    await press("Cancel");
    await press("Delete");
    await press("Delete");
    expect(mock.callService.mock.calls[0]?.slice(1, 3)).toEqual([
      "delete_sleep",
      { device_id: "d1", sleep_id: "p1", revision: 1 },
    ]);
  });

  it("tells if somebody else changed or deleted the entry", async () => {
    await edit();
    mock.send(makeView({ sleeps: [makePhase({ revision: 2, note: "From Oma" })] }));
    await settle();
    expect(text(dialog().shadowRoot)).toContain("Somebody else changed this entry");
    await press("Load new values");
    expect(field("note").value).toBe("From Oma");
    expect(text(dialog().shadowRoot)).not.toContain("Somebody else");
    mock.send(makeView({ sleeps: [] }));
    await settle();
    expect(text(dialog().shadowRoot)).toContain("Somebody else deleted this entry");
  });
});

describe("connection", () => {
  it("subscribes again after a reconnect and after a failure", async () => {
    await show();
    mock.subscribeMessage.mockRejectedValueOnce({ code: "unknown_command" });
    mock.reconnect();
    await settle();
    expect(mock.unsubscribe).toHaveBeenCalledTimes(1);
    expect(text()).toContain("not running");
    await vi.advanceTimersByTimeAsync(5_000);
    expect(mock.subscribeMessage).toHaveBeenCalledTimes(3);
    mock.send(makeView());
    await settle();
    expect(text()).toContain("Kind A");
  });

  it("does not render again for changes of other entities", async () => {
    await show();
    card.hass = { ...mock.hass, entities: {} };
    expect(card.isUpdatePending).toBe(false);
  });

  it("stops when it is removed", async () => {
    await show();
    card.remove();
    expect(mock.unsubscribe).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(mock.subscribeMessage).toHaveBeenCalledTimes(1);
  });
});

describe("dashboard", () => {
  it("offers a card for the entities of a child", async () => {
    await show();
    const [entry] = (window as unknown as { customCards: Record<string, unknown>[] }).customCards;
    const suggest = entry?.getEntitySuggestion as (hass: unknown, id: string) => unknown;
    expect(suggest(mock.hass, "sensor.a")).toEqual({
      config: { type: "custom:schlummer-card", device_id: "d1" },
    });
    expect(suggest(mock.hass, "light.b")).toBeNull();
    expect(SchlummerCard.getStubConfig(mock.hass)).toEqual({ device_id: "d1" });
  });

  it("rejects an invalid configuration", async () => {
    await show();
    const type = "custom:schlummer-card";
    expect(() => {
      card.setConfig({ type, show_today: "no" as unknown as boolean });
    }).toThrow("show_today");
    card.setConfig({ type });
    await settle();
    expect(text()).toContain("Select a child");
  });
});
