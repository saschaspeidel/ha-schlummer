/**
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SchlummerCard } from "../src/card";
import "../src/details";
import type { SleepDialog } from "../src/sleep-dialog";
import type { CardConfig, SleepPhase } from "../src/types";
import { makeHass, makeMeasurement, makePhase, makeView } from "./helpers";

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
      basis: "habits" as const,
    };
    mock.send(makeView({ suggestion }));
    await settle();
    expect(text()).toContain("Nickerchen in 35 min gegen 13:35");
    expect(text()).toContain("Möglich von 13:20 bis 14:00 · Bettzeit gegen 19:30");
    expect(text()).toContain("Aus den letzten 14 Tagen, kein medizinischer Rat");
    await vi.advanceTimersByTimeAsync(45 * 60_000);
    await settle();
    expect(text()).toContain("seit 10 min fällig");
  });

  it("shows when the child probably wakes up", async () => {
    await show({}, "de");
    const current = running();
    const wakeUp = {
      earliest: "2026-12-02T12:15:00+00:00",
      expected: "2026-12-02T12:30:00+00:00",
      latest: "2026-12-02T12:50:00+00:00",
      original: "2026-12-02T12:26:00+00:00",
    };
    mock.send(makeView({ current, since: current.start, sleeps: [current], wake_up: wakeUp }));
    await settle();
    expect(text()).toContain("Aufwachen in 30 min gegen 13:30");
    expect(text()).toContain("Möglich von 13:15 bis 13:50");
    expect(text()).not.toContain("ursprünglich");
    await vi.advanceTimersByTimeAsync(31 * 60_000);
    await settle();
    expect(text()).toContain("Aufwachen Jederzeit gegen 13:30");
    const changed = { ...wakeUp, original: "2026-12-02T12:10:00+00:00" };
    mock.send(makeView({ current, since: current.start, sleeps: [current], wake_up: changed }));
    await settle();
    expect(text()).toContain("gegen 13:30 ursprünglich 13:10 Möglich von");
  });

  it("shows the age, in years only from the first birthday on", async () => {
    await show({}, "de");
    mock.send(makeView({ birth_date: "2026-04-18" }));
    await settle();
    expect(text()).toContain("Kind A 7 Monate, 2 Wochen");
    mock.send(makeView({ birth_date: "2024-08-18" }));
    await settle();
    expect(text()).toContain("2,3 Jahre · 27 Monate, 2 Wochen");
    mock.send(makeView({ birth_date: "2026-11-30" }));
    await settle();
    expect(text()).toContain("Kind A 2 Tage");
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
    expect(text()).toContain("This view is outdated");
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
    button("8 minutes").click();
    await settle();
    expect(mock.callService.mock.calls[0]?.slice(1, 3)).toEqual([
      "update_sleep",
      {
        device_id: "d1",
        sleep_id: "p2",
        revision: 4,
        interruptions: [
          { id: "i1", at: "2026-12-02T11:20:00+00:00", duration: 1.5 },
          { id: "i2", at: "2026-12-02T11:40:00+00:00", duration: 8 },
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

describe("putting to bed", () => {
  const settling = (changes = {}) => ({
    since: "2026-12-02T11:48:00+00:00",
    caregiver_id: null,
    is_decided: false,
    ...changes,
  });
  const calls = () => mock.callService.mock.calls.map((call) => call.slice(1, 3));

  it("begins with one tap, but can be skipped", async () => {
    await show({}, "de");
    mock.send(makeView());
    await settle();
    expect(text()).not.toContain("Klappt nicht");
    button("Eingeschlafen").click();
    await settle();
    button("Oma").click();
    await settle();
    button("Hinlegen").click();
    expect(calls()).toEqual([
      ["start_sleep", { device_id: "d1" }],
      ["lay_down", { device_id: "d1", caregiver: "c2" }],
    ]);
  });

  it("shows how long it takes, without a player and without a suggestion", async () => {
    await show({}, "de");
    const suggestion = {
      type: "nap" as const,
      earliest: "2026-12-02T11:20:00+00:00",
      suggested: "2026-12-02T11:35:00+00:00",
      latest: "2026-12-02T12:00:00+00:00",
      bedtime: null,
      basis: "habits" as const,
    };
    mock.send(makeView({ settling: settling(), suggestion }));
    await settle();
    expect(text()).toContain("Schläft ein 12 min");
    expect(text()).toContain("seit 12:48 · wach seit 11:30");
    expect(text()).not.toMatch(/Hinlegen|Nächster Schlaf/);
    button("Klappt nicht").click();
    await settle();
    button("Eingeschlafen").click();
    expect(calls()).toEqual([
      ["cancel_settling", { device_id: "d1" }],
      ["start_sleep", { device_id: "d1" }],
    ]);
  });

  it("changes the caregiver for everybody", async () => {
    await show();
    mock.send(makeView({ settling: settling() }));
    await settle();
    expect(button("Mama").getAttribute("aria-pressed")).toBe("true");
    button("Oma").click();
    await settle();
    expect(calls()).toEqual([["lay_down", { device_id: "d1", caregiver: "c2" }]]);
    mock.send(makeView({ settling: settling({ caregiver_id: "c2", is_decided: true }) }));
    await settle();
    expect(button("Oma").getAttribute("aria-pressed")).toBe("true");
  });

  it("tells in the history how long it took, and can be corrected", async () => {
    await show();
    mock.send(makeView({ sleeps: [makePhase({ laid_down: "2026-12-02T08:45:20+00:00" })] }));
    await settle();
    button("1 nap").click();
    await settle();
    expect(text()).toContain("asleep after 15 min");
    button("Edit: Nap").click();
    await settle();
    const dialog = card.shadowRoot?.querySelector("schlummer-sleep-dialog")?.shadowRoot;
    const input = dialog?.querySelector<HTMLInputElement>("[name=laid-down]");
    if (!dialog || !input) throw new Error("No field");
    expect(input.value).toBe("2026-12-02T09:45");
    input.value = "";
    input.dispatchEvent(new Event("change"));
    await settle();
    button("Save", dialog).click();
    await settle();
    expect(calls()).toEqual([
      ["update_sleep", { device_id: "d1", sleep_id: "p1", revision: 1, laid_down: null }],
    ]);
  });
});

describe("sound", () => {
  const showSound = async (
    endsAt: string | null,
    error: string | null = null,
    untilWake = false,
  ): Promise<void> => {
    await show();
    mock.send(makeView({ sound: { ends_at: endsAt, until_wake: untilWake, minutes: 45, error } }));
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

  it("tells if it lasts until the child gets up", async () => {
    await showSound("2026-12-03T04:00:00+00:00", null, true);
    expect(text()).toContain("Until getting up");
    expect(text()).not.toContain("left");
  });

  it("tells if the player did not stop", async () => {
    await showSound("2026-12-02T12:01:00+00:00", "sound_not_stopped");
    expect(text()).toContain("exceptions.sound_not_stopped.message");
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

  it("starts in bed and can go without a location", async () => {
    await show();
    mock.send(makeView());
    await settle();
    button("Add sleep").click();
    await settle();
    const select = dialog().shadowRoot?.querySelector<HTMLSelectElement>("[name=location]");
    expect(select?.value).toBe("bed");
    if (select) select.value = "";
    select?.dispatchEvent(new Event("change"));
    await press("Save");
    expect(mock.callService.mock.calls[0]?.[2]).toMatchObject({ location: null });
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

  it("shows sleep of a few seconds, so it can be deleted", async () => {
    await show();
    const short = makePhase({ end: "2026-12-02T09:00:27+00:00" });
    mock.send(makeView({ sleeps: [short] }));
    await settle();
    expect(card.shadowRoot?.querySelector("rect.nap")?.getAttribute("width")).toBe("1.00%");
    button("Wednesday").click();
    await settle();
    button("Edit").click();
    await settle();
    await press("Delete");
    await press("Delete");
    expect(mock.callService.mock.calls[0]?.[1]).toBe("delete_sleep");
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

describe("weight and height", () => {
  const curves = {
    percentiles: [3, 15, 50, 85, 97],
    weight: [
      { day: "2026-03-01", values: [2.4, 2.8, 3.2, 3.7, 4.2] },
      { day: "2026-12-02", values: [6.6, 7.3, 8.2, 9.3, 10.4] },
    ],
    height: [],
  };
  const inside = async (tag: string): Promise<ShadowRoot> => {
    const element = card.shadowRoot?.querySelector<SleepDialog>(tag);
    if (!element?.shadowRoot) throw new Error(`No ${tag}`);
    await element.updateComplete;
    return element.shadowRoot;
  };
  const input = (root: ShadowRoot, name: string, value: string): void => {
    const field = root.querySelector<HTMLInputElement>(`[name=${name}]`);
    if (!field) throw new Error(`No field ${name}`);
    field.value = value;
    field.dispatchEvent(new Event("input"));
    field.dispatchEvent(new Event("change"));
  };
  const measurements = [
    makeMeasurement(),
    makeMeasurement({
      id: "m2",
      day: "2026-12-01",
      weight: 8.25,
      height: null,
      weight_percentile: 0.4,
      height_percentile: null,
    }),
  ];
  const showGrowth = async (changes = {}, language = "en"): Promise<ShadowRoot> => {
    await show({}, language);
    mock.sendMessagePromise.mockResolvedValue(curves);
    mock.send(makeView({ measurements, ...changes }));
    await settle();
    return inside("schlummer-growth");
  };

  it("shows the latest value of each kind with its percentile", async () => {
    const root = await showGrowth({}, "de");
    expect(text(root)).toContain("8,25 kg Perzentil < 1 01.12.2026");
    expect(root.querySelectorAll(".curve")).toHaveLength(5);
    expect(root.querySelectorAll("circle")).toHaveLength(2);
    button("Größe", root.querySelector(".chips")).click();
    await inside("schlummer-growth");
    expect(text(root)).toContain("65,7 cm Perzentil 48 01.09.2026");
    expect(root.querySelectorAll("circle")).toHaveLength(1);
  });

  it("requests the lines once a day, and again after a failure", async () => {
    await show();
    mock.sendMessagePromise.mockRejectedValueOnce(new Error("Connection lost"));
    for (let count = 0; count < 4; count += 1) {
      mock.send(makeView({ measurements }));
      await settle();
    }
    expect(mock.sendMessagePromise).toHaveBeenCalledTimes(2);
    mock.send({ available: false });
    mock.send(makeView({ measurements }));
    expect(mock.sendMessagePromise).toHaveBeenCalledTimes(3);
  });

  it("shows no percentiles without the sex", async () => {
    const root = await showGrowth({
      percentiles: false,
      measurements: [makeMeasurement({ weight_percentile: null, height_percentile: null })],
    });
    expect(mock.sendMessagePromise).not.toHaveBeenCalled();
    expect(root.querySelectorAll(".curve")).toHaveLength(0);
    expect(text(root)).toContain("set the sex");
    expect(text(root)).not.toContain("percentile 5");
  });

  it("adds a measurement for today", async () => {
    const root = await showGrowth({ measurements: [] });
    expect(text(root)).toContain("No measurements yet");
    button("Add measurement", root).click();
    await settle();
    const dialog = await inside("schlummer-measurement-dialog");
    input(dialog, "weight", "8.4");
    button("Save", dialog).click();
    await settle();
    expect(mock.callService.mock.calls[0]?.slice(1, 3)).toEqual([
      "create_measurement",
      { device_id: "d1", day: "2026-12-02", weight: 8.4, height: null },
    ]);
  });

  it("changes and deletes a measurement", async () => {
    const root = await showGrowth();
    button("All measurements (2)", root).click();
    await inside("schlummer-growth");
    button("Edit: Sep 1, 2026", root).click();
    await settle();
    const dialog = await inside("schlummer-measurement-dialog");
    input(dialog, "height", "66");
    button("Save", dialog).click();
    await settle();
    expect(mock.callService.mock.calls[0]?.slice(1, 3)).toEqual([
      "update_measurement",
      {
        device_id: "d1",
        measurement_id: "m1",
        revision: 1,
        day: "2026-09-01",
        weight: 7.3,
        height: 66,
      },
    ]);
    button("Edit: Sep 1, 2026", root).click();
    await settle();
    await inside("schlummer-measurement-dialog");
    button("Delete", dialog).click();
    await inside("schlummer-measurement-dialog");
    expect(text(dialog)).toContain("Delete this measurement for good?");
    button("Delete", dialog).click();
    expect(mock.callService.mock.calls[1]?.slice(1, 3)).toEqual([
      "delete_measurement",
      { device_id: "d1", measurement_id: "m1", revision: 1 },
    ]);
  });

  it("downloads the export with a signed link", async () => {
    await showGrowth();
    button("Export as CSV").click();
    const dialog = await inside("schlummer-export-dialog");
    input(dialog, "first", "2026-12-03");
    button("Download", dialog).click();
    await inside("schlummer-export-dialog");
    expect(text(dialog)).toContain("last day has to be after");

    input(dialog, "first", "2026-11-01");
    mock.sendMessagePromise.mockResolvedValue({ path: "/api/signed" });
    const links: string[] = [];
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      links.push(this.getAttribute("href") ?? "");
    });
    button("Download", dialog).click();
    await settle();
    click.mockRestore();
    expect(mock.sendMessagePromise).toHaveBeenLastCalledWith({
      type: "auth/sign_path",
      path: "/api/schlummer/export/d1?first=2026-11-01&last=2026-12-02",
      expires: 30,
    });
    expect(links).toEqual(["/api/signed"]);
  });
});

describe("import", () => {
  const result = { sleeps: 2, measurements: 1, known: 3, skipped: 1 };
  const answer = (data: unknown, ok = true): Response =>
    ({ ok, json: () => Promise.resolve(data) }) as Response;
  const root = (): ShadowRoot => {
    const found = card.shadowRoot?.querySelector("schlummer-import-dialog")?.shadowRoot;
    if (!found) throw new Error("No dialog");
    return found;
  };
  const choose = async (): Promise<void> => {
    const input = root().querySelector("input");
    if (!input) throw new Error("No field");
    Object.defineProperty(input, "files", {
      configurable: true,
      value: [new File(["record,start"], "a.csv")],
    });
    input.dispatchEvent(new Event("change"));
    await settle();
    await settle();
  };

  it("shows a preview and imports only after a confirmation", async () => {
    await show();
    mock.send(makeView());
    await settle();
    button("Import CSV").click();
    await settle();
    expect(button("Import", root()).disabled).toBe(true);
    mock.fetchWithAuth.mockResolvedValue(
      answer({ ...result, problems: [{ line: 7, key: "overlap" }] }),
    );
    await choose();
    expect(mock.fetchWithAuth.mock.calls[0]?.[0]).toBe("/api/schlummer/import/d1?preview=1");
    expect(text(root())).toContain("Will be imported: Sleep phases: 2");
    expect(text(root())).toContain("Line 7: [component.schlummer.exceptions.overlap.message]");
    button("Import", root()).click();
    await settle();
    await settle();
    expect(mock.fetchWithAuth.mock.calls[1]?.[0]).toBe("/api/schlummer/import/d1");
    expect(text(root())).toContain("Imported: Sleep phases: 2");
    expect(mock.fetchWithAuth).toHaveBeenCalledTimes(2);
  });

  it("tells why a file is refused", async () => {
    await show();
    mock.send(makeView());
    await settle();
    button("Import CSV").click();
    mock.fetchWithAuth.mockResolvedValue(answer({ key: "import_wrong_format" }, false));
    await choose();
    expect(text(root())).toContain("exceptions.import_wrong_format.message");
    expect(button("Import", root()).disabled).toBe(true);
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
  const compact = {
    device_id: "d1",
    show_age: false,
    show_actions: true,
    show_caregiver: false,
    show_sound: false,
    show_suggestion: true,
    show_today: false,
    show_history: false,
    show_growth: false,
    show_export: false,
  };
  const suggestion = {
    type: "nap" as const,
    earliest: "2026-12-02T12:20:00+00:00",
    suggested: "2026-12-02T12:35:00+00:00",
    latest: "2026-12-02T13:00:00+00:00",
    bedtime: null,
    basis: "habits" as const,
  };
  const sound = { minutes: 45, ends_at: null, until_wake: false, error: null };

  it("offers a card for the entities of a child", async () => {
    await show();
    const [entry] = (window as unknown as { customCards: Record<string, unknown>[] }).customCards;
    const suggest = entry?.getEntitySuggestion as (hass: unknown, id: string) => unknown;
    expect(suggest(mock.hass, "sensor.a")).toEqual({
      config: { type: "custom:schlummer-card", ...compact },
    });
    expect(suggest(mock.hass, "light.b")).toBeNull();
    expect(SchlummerCard.getStubConfig(mock.hass)).toEqual(compact);
  });

  it("starts compact as a new card", async () => {
    await show(SchlummerCard.getStubConfig(makeHass().hass));
    mock.send(makeView({ suggestion, measurements: [makeMeasurement()], sound }));
    await settle();
    const shown = text();
    expect(shown).toMatch(/Kind A.*Awake.*Fell asleep.*Next sleep/);
    expect(shown).not.toMatch(/months|Mama|Sound|Today|Last 7 days|CSV/);
    expect(card.shadowRoot?.querySelector("schlummer-growth")).toBeNull();
  });

  it("shows everything if the configuration mentions no section, as before", async () => {
    await show();
    mock.send(makeView({ suggestion, measurements: [makeMeasurement()], sound }));
    await settle();
    expect(text()).toMatch(/months.*Fell asleep.*Mama.*Sound.*Next sleep.*Today.*Last 7 days.*CSV/);
    expect(card.shadowRoot?.querySelector("schlummer-growth")).not.toBeNull();
  });

  it("opens the page of the child with a tap on the name", async () => {
    await show();
    mock.send(makeView());
    await settle();
    const before = window.history.length;
    const link = card.shadowRoot?.querySelector<HTMLAnchorElement>("h2 a");
    expect(link?.getAttribute("href")).toBe("/schlummer/d1/today");
    const moved = vi.fn();
    window.addEventListener("location-changed", moved, { once: true });
    link?.click();
    expect(moved).toHaveBeenCalledTimes(1);
    expect(window.location.pathname).toBe("/schlummer/d1/today");
    // The way back leads to the dashboard
    expect(window.history.length).toBe(before + 1);
  });

  it("shows only the name if the page is missing", async () => {
    await show();
    mock.hass.panels = {};
    card.hass = { ...mock.hass };
    mock.send(makeView());
    await settle();
    expect(card.shadowRoot?.querySelector("h2 a")).toBeNull();
    expect(text()).toContain("Kind A");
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
