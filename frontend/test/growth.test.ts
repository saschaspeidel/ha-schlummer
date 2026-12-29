/**
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { describe, expect, it } from "vitest";

import { addMonths, ageOn, ageTicks, plot, pointsOf, valueTicks } from "../src/growth";
import { makeMeasurement } from "./helpers";

const SIZE = { width: 340, height: 220, left: 30, right: 40, top: 10, bottom: 20 };

describe("age", () => {
  it("has years, months and weeks", () => {
    expect(ageOn("2024-09-10", "2026-12-29")).toEqual({
      years: 2.3,
      months: 27,
      weeks: 2,
      days: 840,
    });
    expect(ageOn("2026-01-31", "2026-02-28")).toMatchObject({ months: 1, weeks: 0 });
    expect(ageOn("2026-12-20", "2026-12-29")).toMatchObject({ months: 0, weeks: 1, days: 9 });
    expect(ageOn("2026-12-30", "2026-12-29")).toBeNull();
  });

  it("does not round up to the next birthday", () => {
    expect(ageOn("2024-12-30", "2026-12-29")?.years).toBe(1.9);
    expect(ageOn("2024-12-29", "2026-12-29")?.years).toBe(2);
  });
});

describe("axes", () => {
  it("has round values within the range", () => {
    expect(valueTicks(2.1, 10.7)).toEqual([4, 6, 8, 10]);
    expect(valueTicks(46, 92)).toEqual([50, 60, 70, 80, 90]);
    expect(valueTicks(3, 3.4)).toEqual([3, 3.1, 3.2, 3.3, 3.4]);
  });

  it("counts months like the server", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2026-11-15", 14)).toBe("2028-01-15");
  });

  it("has a tick at birth and at most seven", () => {
    expect(ageTicks("2026-03-01", "2026-03-01")).toEqual([{ months: 0, day: "2026-03-01" }]);
    expect(ageTicks("2026-03-01", "2026-12-02").map((tick) => tick.months)).toEqual([
      0, 2, 4, 6, 8,
    ]);
    expect(ageTicks("2016-03-01", "2026-12-02").map((tick) => tick.months)).toEqual([
      0, 24, 48, 72, 96, 120,
    ]);
  });
});

describe("plot", () => {
  it("places values between birth and today", () => {
    const points = pointsOf(
      [makeMeasurement({ day: "2026-03-01", weight: 3 }), makeMeasurement({ weight: null })],
      "weight",
    );
    expect(points).toHaveLength(1);
    const chart = plot(points, null, "weight", "2026-03-01", "2026-12-02", SIZE);
    expect(chart.points[0]?.x).toBe(30);
    expect(chart.curves).toEqual([]);
  });

  it("does not fail on the day of birth", () => {
    const points = pointsOf([makeMeasurement({ day: "2026-03-01" })], "weight");
    const curves = {
      percentiles: [50],
      weight: [{ day: "2026-03-01", values: [3.2] }],
      height: [],
    };
    const chart = plot(points, curves, "weight", "2026-03-01", "2026-03-01", SIZE);
    expect(chart.points[0]?.x).toBe(30);
    expect(chart.curves[0]).toMatchObject({ percentile: 50, x: 30 });
    expect(Number.isFinite(chart.points[0]?.y)).toBe(true);
  });

  it("drops labels that would overlap", () => {
    const labels = (values: number[]): number[] =>
      plot(
        [],
        {
          percentiles: [3, 15, 50, 85, 97],
          weight: [
            { day: "2026-03-01", values: [0, 0, 0, 0, 0] },
            { day: "2026-12-02", values },
          ],
          height: [],
        },
        "weight",
        "2026-03-01",
        "2026-12-02",
        SIZE,
      )
        .curves.filter((curve) => curve.hasLabel)
        .map((curve) => curve.percentile);
    expect(labels([20, 40, 60, 80, 100])).toEqual([3, 15, 50, 85, 97]);
    expect(labels([80, 85, 90, 95, 100])).toEqual([3, 50, 97]);
    expect(labels([98, 98.5, 99, 99.5, 100])).toEqual([50]);
  });
});
