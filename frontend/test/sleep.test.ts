/**
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { describe, expect, it } from "vitest";

import { createTranslate } from "../src/localize";
import { changedFields, netSeconds, segmentsOfDay, timeAfter, toDraft } from "../src/sleep";
import { Clock, formatDuration, formatShort } from "../src/time";
import { clock, config, makePhase } from "./helpers";

const night = makePhase({
  type: "night",
  start: "2026-12-01T18:00:00+00:00",
  end: "2026-12-02T06:00:00+00:00",
  interruptions: [{ id: "i1", at: "2026-12-01T22:50:00+00:00", duration: 1200 }],
});

describe("times", () => {
  it("formats durations", () => {
    expect(formatDuration(-5)).toBe("0\u00a0min");
    expect(formatDuration(59 * 60 + 59)).toBe("59\u00a0min");
    expect(formatDuration(7200)).toBe("2\u00a0h");
    expect(formatDuration(20700)).toBe("5\u00a0h 45\u00a0min");
    expect(formatShort(3900)).toBe("1:05\u00a0h");
  });

  it("uses the time zone of Home Assistant and the format of the user", () => {
    expect(clock.local("2026-12-02T23:30:00+00:00")).toBe("2026-12-03T00:30");
    expect(clock.time("2026-12-02T12:05:00+00:00")).toBe("13:05");
    expect(clock.day("2026-12-02")).toBe("Wed\u00a02");
    const american = new Clock({ config, locale: { language: "en", time_format: "12" } });
    expect(american.time("2026-12-02T12:05:00+00:00")).toMatch(/^1:05\sPM$/);
  });
});

describe("timeline", () => {
  it("splits a night at midnight, together with its interruption", () => {
    const [first] = segmentsOfDay([night], "2026-12-01", clock, 0);
    const [second] = segmentsOfDay([night], "2026-12-02", clock, 0);
    expect(first).toMatchObject({ from: 19 / 24, to: 1 });
    expect(first?.interruptions).toEqual([{ from: (23 * 60 + 50) / 1440, to: 1 }]);
    expect(second).toMatchObject({ from: 0, to: 7 / 24 });
    expect(second?.interruptions).toEqual([{ from: 0, to: 10 / 1440 }]);
    expect(segmentsOfDay([night], "2026-12-03", clock, 0)).toEqual([]);
  });

  it("lets a running phase grow", () => {
    const phase = makePhase({ end: null });
    const [segment] = segmentsOfDay([phase], "2026-12-02", clock, Date.parse("2026-12-02T11:00Z"));
    expect(segment?.to).toBe(0.5);
  });

  it("keeps sleep that starts and ends in the same minute", () => {
    const phase = makePhase({
      start: "2026-12-02T11:00:01+00:00",
      end: "2026-12-02T11:00:08+00:00",
    });
    expect(segmentsOfDay([phase], "2026-12-02", clock, 0)).toMatchObject([{ from: 0.5, to: 0.5 }]);
    expect(segmentsOfDay([phase], "2026-12-03", clock, 0)).toEqual([]);
  });

  it("keeps sleep that seems to end before its start when the clocks are set back", () => {
    const phase = makePhase({
      start: "2026-10-25T00:50:00+00:00",
      end: "2026-10-25T01:10:00+00:00",
    });
    const [segment] = segmentsOfDay([phase], "2026-10-25", clock, 0);
    expect(segment?.to).toBe(segment?.from);
  });

  it("subtracts interruptions", () => {
    expect(netSeconds(night, 0)).toBe(12 * 3600 - 1200);
  });
});

describe("form", () => {
  it("sends nothing without a change", () => {
    expect(changedFields(toDraft(night, clock), toDraft(night, clock), night)).toEqual({});
  });

  it("sends only what was changed", () => {
    const original = toDraft(night, clock);
    const draft = { ...original, note: " Teething ", end: "", location: "car" };
    expect(changedFields(draft, original, night)).toEqual({
      note: "Teething",
      end: null,
      location: "car",
    });
  });

  it("keeps the exact time of unchanged interruptions", () => {
    const original = toDraft(night, clock);
    const draft = {
      ...original,
      interruptions: [
        ...original.interruptions.map((item) => ({ ...item, minutes: "7.5" })),
        { time: "02:00", minutes: "5" },
      ],
    };
    expect(changedFields(draft, original, night)).toEqual({
      interruptions: [
        { id: "i1", at: "2026-12-01T22:50:00+00:00", duration: 7.5 },
        { at: "2026-12-02T02:00", duration: 5 },
      ],
    });
  });

  it("does not put an interruption before a start with seconds", () => {
    const phase = makePhase();
    const original = toDraft(phase, clock);
    const draft = { ...original, interruptions: [{ time: "10:00", minutes: "5" }] };
    expect(changedFields(draft, original, phase)).toEqual({
      interruptions: [{ at: phase.start, duration: 5 }],
    });
  });

  it("finds the day of an interruption", () => {
    expect(timeAfter("2026-12-31T19:00", "02:15")).toBe("2027-01-01T02:15");
    expect(timeAfter("2026-12-31T19:00", "19:00")).toBe("2026-12-31T19:00");
  });
});

it("translates, with English as the fallback", () => {
  expect(createTranslate("de-CH")("in", { duration: "5 min" })).toBe("in 5 min");
  expect(createTranslate("de")("awake")).toBe("Wach");
  expect(createTranslate("fr")("awake")).toBe("Awake");
});
