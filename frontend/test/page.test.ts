/**
 * Author: Sascha Speidel
 * Created: 2026-12-31
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import "../src/page";
import type { SchlummerPage } from "../src/page";
import { addDays } from "../src/time";
import type { DaySummary, HomeAssistant } from "../src/types";
import { makeHass, makePhase, makeView } from "./helpers";

let mock: ReturnType<typeof makeHass>;
let page: SchlummerPage;

async function settle(): Promise<void> {
  await vi.advanceTimersByTimeAsync(0);
  await page.updateComplete;
}

const daysUntil = (last: string): DaySummary[] =>
  [-6, -5, -4, -3, -2, -1, 0].map((offset) => ({
    day: addDays(last, offset),
    night: null,
    naps: 0,
    nap_sleep: 0,
    awake: null,
  }));

/** Shows the page of a family with two children. Child B comes second. */
async function show(path = "", changes: Partial<HomeAssistant> = {}, narrow = true): Promise<void> {
  mock = makeHass();
  const entities = {
    ...mock.hass.entities,
    "sensor.c": { platform: "schlummer", device_id: "d3" },
  };
  page = document.createElement("schlummer-page") as SchlummerPage;
  page.narrow = narrow;
  page.hass = { ...mock.hass, entities, ...changes };
  page.route = { prefix: "/schlummer", path };
  document.body.append(page);
  await settle();
  mock.send(makeView({ days: daysUntil("2026-12-02") }));
  await settle();
}

const text = (): string => (page.shadowRoot?.textContent ?? "").replace(/\s+/g, " ");

function find(selector: string, label: string): HTMLElement {
  const found = [...(page.shadowRoot?.querySelectorAll<HTMLElement>(selector) ?? [])].find((item) =>
    `${item.getAttribute("aria-label") ?? ""} ${item.textContent}`.includes(label),
  );
  if (!found) throw new Error(`No ${selector} "${label}"`);
  return found;
}

/** Returns the last subscription or request of a kind. */
const lastDevice = (): unknown =>
  (mock.subscribeMessage.mock.lastCall as unknown[] | undefined)?.[1];

const periods = (): Record<string, unknown>[] =>
  mock.sendMessagePromise.mock.calls
    .map(([message]) => message)
    .filter(({ type }) => type === "schlummer/history");

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-02T12:00:00Z") });
  window.history.replaceState(null, "", "/schlummer");
});

afterEach(() => {
  page.remove();
  vi.useRealTimers();
});

describe("children", () => {
  it("starts with the first child and today", async () => {
    await show();
    expect(lastDevice()).toMatchObject({ device_id: "d1" });
    expect(text()).toContain("Fell asleep");
    expect(find("a", "Kind A").getAttribute("aria-current")).toBe("page");
    expect(find("a", "Kind B").hasAttribute("aria-current")).toBe(false);
    expect(find("a", "Today").getAttribute("aria-current")).toBe("page");
  });

  it("follows the address", async () => {
    await show("/d3/growth");
    expect(lastDevice()).toMatchObject({ device_id: "d3" });
    expect(text()).not.toContain("Fell asleep");
    page.route = { prefix: "/schlummer", path: "/d1/today" };
    await settle();
    expect(lastDevice()).toMatchObject({ device_id: "d1" });
    expect(text()).toContain("Loading");
  });

  it("changes the address with a tap, without a new entry to go back to", async () => {
    await show();
    const changed = vi.fn();
    window.addEventListener("location-changed", changed, { once: true });
    const entries = window.history.length;
    find("a", "Kind B").click();
    expect(window.location.pathname).toBe("/schlummer/d3/today");
    expect(changed).toHaveBeenCalledTimes(1);
    expect(window.history.length).toBe(entries);
  });

  it("explains what to do without a child", async () => {
    await show("", { entities: {} });
    expect(text()).toContain("Add a child in the settings");
    expect(mock.subscribeMessage).not.toHaveBeenCalled();
  });

  it("offers the settings only to administrators", async () => {
    await show();
    expect(text()).toContain("Settings");
    page.remove();
    await show("", { user: { is_admin: false } });
    expect(text()).not.toContain("Settings");
    expect(text()).toContain("Export as CSV");
  });
});

describe("history", () => {
  const earlier = {
    days: daysUntil("2026-11-25"),
    sleeps: [
      makePhase({
        id: "old",
        start: "2026-11-24T11:00:00+00:00",
        end: "2026-11-24T12:00:00+00:00",
        day: "2026-11-24",
      }),
    ],
  };

  it("goes back week by week and edits an old entry", async () => {
    await show("/d1/history");
    expect(text()).toContain("Nov 26");
    expect(periods()).toEqual([]);
    expect(find("button", "Later week").hasAttribute("disabled")).toBe(true);

    mock.sendMessagePromise.mockResolvedValue(earlier);
    find("button", "Earlier week").click();
    await settle();
    expect(periods()).toEqual([
      { type: "schlummer/history", device_id: "d1", first: "2026-11-19", last: "2026-11-25" },
    ]);
    find("button", "November 24").click();
    await settle();
    find("button", "Edit: Nap 12:00").click();
    await settle();
    const dialog = page.shadowRoot?.querySelector("schlummer-sleep-dialog");
    expect(dialog?.shadowRoot?.querySelector<HTMLInputElement>("[name=start]")?.value).toBe(
      "2026-11-24T12:00",
    );

    // A change could have been in this week
    mock.send(makeView({ days: daysUntil("2026-12-02") }));
    await settle();
    expect(periods()).toHaveLength(2);
    expect(text()).toContain("Nap 12:00");

    find("button", "Later week").click();
    await settle();
    expect(periods()).toHaveLength(2);
    expect(text()).not.toContain("Nap 12:00");
  });

  it("jumps to a day, but not before the birth", async () => {
    await show("/d1/history", {}, false);
    mock.sendMessagePromise.mockResolvedValue(earlier);
    const field = page.shadowRoot?.querySelector<HTMLInputElement>("input[type=date]");
    if (!field) throw new Error("No field");
    const jump = async (day: string): Promise<void> => {
      field.value = day;
      field.dispatchEvent(new Event("change"));
      await settle();
    };
    await jump("2020-01-01");
    expect(periods()).toEqual([]);
    await jump("2026-11-24");
    expect(periods().at(-1)).toMatchObject({ first: "2026-11-19", last: "2026-11-25" });
    // With enough room, the day is next to the week
    expect(text()).toContain("Tuesday, November 24");
    expect(text()).toContain("Nap 12:00");
  });

  it("tells if a week cannot be loaded, and ignores late answers", async () => {
    await show("/d1/history");
    mock.sendMessagePromise.mockRejectedValueOnce(new Error("Connection lost"));
    find("button", "Earlier week").click();
    await settle();
    expect(text()).toContain("That did not work");

    let answer: (value: unknown) => void = () => undefined;
    mock.sendMessagePromise.mockReturnValueOnce(
      new Promise((resolve) => {
        answer = resolve;
      }),
    );
    find("button", "Earlier week").click();
    await settle();
    expect(text()).toContain("Loading");
    find("a", "Kind B").click();
    page.route = { prefix: "/schlummer", path: "/d3/history" };
    await settle();
    answer(earlier);
    mock.send(makeView({ days: daysUntil("2026-12-02") }));
    await settle();
    expect(text()).toContain("Nov 26");
  });
});
