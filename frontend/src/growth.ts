/**
 * Calculations for the chart of weight and height, without any user interface.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import type { GrowthCurves, GrowthKind, Measurement } from "./types";

const DAY = 86_400_000;

/** A measured value of one kind. */
export interface GrowthPoint {
  measurement: Measurement;
  value: number;
  percentile: number | null;
}

/** Returns the values of one kind, oldest first. */
export function pointsOf(measurements: Measurement[], kind: GrowthKind): GrowthPoint[] {
  return measurements.flatMap((measurement) => {
    const value = measurement[kind];
    if (value === null) return [];
    return [{ measurement, value, percentile: measurement[`${kind}_percentile`] }];
  });
}

/** Converts a value to a position in the chart. */
export type Scale = (value: number) => number;

/** Returns a linear scale. */
function linear(from: number, to: number, start: number, end: number): Scale {
  const factor = to > from ? (end - start) / (to - from) : 0;
  return (value) => start + (value - from) * factor;
}

/** Returns up to seven round numbers within a range. */
export function valueTicks(minimum: number, maximum: number): number[] {
  const rough = (maximum - minimum) / 6;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = power * ([1, 2, 5, 10].find((factor) => factor * power >= rough) ?? 10);
  const first = Math.ceil(minimum / step);
  const count = Math.floor(maximum / step) - first + 1;
  return Array.from({ length: count }, (_, index) => Number(((first + index) * step).toFixed(6)));
}

/** Returns the day that completes a number of months, like the server counts them. */
export function addMonths(day: string, months: number): string {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
  const lastOfMonth = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + months, Math.min(date, lastOfMonth)))
    .toISOString()
    .slice(0, 10);
}

/** The age of a child in the units people use. */
export interface Age {
  /** Years with one decimal. Never the next full number before the birthday. */
  years: number;
  /** All completed months, also those of the years. */
  months: number;
  /** Completed weeks after the last month. */
  weeks: number;
  /** All days since the birth. */
  days: number;
}

/** Returns the age on a day, or null before the birth. */
export function ageOn(birthDate: string, today: string): Age | null {
  const daysBetween = (from: string, to: string): number =>
    Math.round((Date.parse(to) - Date.parse(from)) / DAY);
  const days = daysBetween(birthDate, today);
  if (days < 0) return null;
  let months = Math.floor(days / 31);
  while (addMonths(birthDate, months + 1) <= today) months += 1;
  const fullYears = Math.floor(months / 12);
  const birthday = addMonths(birthDate, fullYears * 12);
  const share =
    daysBetween(birthday, today) /
    daysBetween(birthday, addMonths(birthDate, (fullYears + 1) * 12));
  return {
    years: fullYears + Math.min(Math.round(share * 10), 9) / 10,
    months,
    weeks: Math.floor(daysBetween(addMonths(birthDate, months), today) / 7),
    days,
  };
}

/** Returns the ages in months for the axis, at most seven. */
export function ageTicks(birthDate: string, today: string): { months: number; day: string }[] {
  const months = (Date.parse(today) - Date.parse(birthDate)) / DAY / 30.4375;
  const step = [1, 2, 3, 6, 12, 24, 36].find((size) => months / size <= 6) ?? 60;
  const ticks = [];
  for (let age = 0; ; age += step) {
    const day = addMonths(birthDate, age);
    if (day > today) return ticks;
    ticks.push({ months: age, day });
  }
}

export interface Size {
  width: number;
  height: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** The line of a percentile. The label stands at its end, unless there is no space. */
export interface Curve {
  percentile: number;
  path: string;
  x: number;
  y: number;
  hasLabel: boolean;
}

/** Height of a label in pixels. */
const LABEL_HEIGHT = 11;

/** Drops labels that would overlap. The middle and the outer lines come first. */
function chooseLabels(curves: Omit<Curve, "hasLabel">[]): Curve[] {
  const last = curves.length - 1;
  const middle = last / 2;
  const order = curves.map((_, index) => index).sort((a, b) => priority(a) - priority(b));
  function priority(index: number): number {
    return index === middle ? 0 : index === 0 || index === last ? 1 : 2;
  }
  const labeled: number[] = [];
  for (const index of order) {
    const y = curves[index]?.y ?? 0;
    if (labeled.every((other) => Math.abs((curves[other]?.y ?? 0) - y) >= LABEL_HEIGHT))
      labeled.push(index);
  }
  return curves.map((curve, index) => ({ ...curve, hasLabel: labeled.includes(index) }));
}

/** Everything the chart draws, in pixels. */
export interface Plot {
  points: (GrowthPoint & { x: number; y: number })[];
  line: string;
  curves: Curve[];
  ages: { months: number; x: number }[];
  values: { value: number; y: number }[];
}

const path = (positions: { x: number; y: number }[]): string =>
  positions
    .map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join("");

/** Returns the chart of one kind from birth until today. */
export function plot(
  points: GrowthPoint[],
  curves: GrowthCurves | null,
  kind: GrowthKind,
  birthDate: string,
  today: string,
  size: Size,
): Plot {
  const lines = curves?.[kind] ?? [];
  const all = [...points.map((point) => point.value), ...lines.flatMap((item) => item.values)];
  const minimum = Math.min(...all);
  const maximum = Math.max(...all);
  // Keeps the marks off the border, and a single value in the middle
  const padding = Math.max((maximum - minimum) * 0.04, 0.2);
  const from = minimum - padding;
  const to = maximum + padding;
  const horizontal = linear(
    Date.parse(birthDate),
    Date.parse(today),
    size.left,
    size.width - size.right,
  );
  const x = (day: string): number => horizontal(Date.parse(day));
  const y = linear(from, to, size.height - size.bottom, size.top);
  const positions = points.map((point) => ({
    ...point,
    x: x(point.measurement.day),
    y: y(point.value),
  }));
  return {
    points: positions,
    line: path(positions),
    curves: chooseLabels(
      (lines.length > 0 ? (curves?.percentiles ?? []) : []).map((percentile, index) => {
        const curve = lines.map((item) => ({ x: x(item.day), y: y(item.values[index] ?? 0) }));
        const end = curve.at(-1);
        return { percentile, path: path(curve), x: end?.x ?? 0, y: end?.y ?? 0 };
      }),
    ),
    ages: ageTicks(birthDate, today).map(({ months, day }) => ({ months, x: x(day) })),
    values: valueTicks(from, to).map((value) => ({ value, y: y(value) })),
  };
}
