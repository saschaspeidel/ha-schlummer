/**
 * Conversion and formatting of times. Everything is shown in the time zone of Home Assistant.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import type { HomeAssistant } from "./types";

export const MINUTE = 60;
export const HOUR = 3600;
const DAY_MINUTES = 1440;

/** Returns seconds as "45 min", "3 h" or "3 h 05 min". */
export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds / MINUTE));
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  // Non-breaking spaces keep number and unit together
  if (hours === 0) return `${minutes}\u00a0min`;
  if (minutes === 0) return `${hours}\u00a0h`;
  return `${hours}\u00a0h ${String(minutes).padStart(2, "0")}\u00a0min`;
}

/** Returns seconds as "3:05 h" for narrow places. */
export function formatShort(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds / MINUTE));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}\u00a0h`;
}

/** Time functions for the settings of the user and the time zone of the server. */
export class Clock {
  private readonly parts: Intl.DateTimeFormat;
  private readonly timeFormat: Intl.DateTimeFormat;
  private readonly dayFormat: Intl.DateTimeFormat;
  private readonly longDayFormat: Intl.DateTimeFormat;
  private readonly dateFormat: Intl.DateTimeFormat;
  private readonly language: string;

  constructor(hass: Pick<HomeAssistant, "locale" | "config">) {
    const timeZone = hass.config.time_zone;
    const { language, time_format: timeFormat } = hass.locale;
    this.parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    this.timeFormat = new Intl.DateTimeFormat(timeFormat === "system" ? undefined : language, {
      timeZone,
      hour: "numeric",
      minute: "2-digit",
      ...(timeFormat === "12" ? { hourCycle: "h12" as const } : {}),
      ...(timeFormat === "24" ? { hourCycle: "h23" as const } : {}),
    });
    // A calendar day has no time zone, so it is formatted as UTC
    this.dayFormat = new Intl.DateTimeFormat(language, {
      timeZone: "UTC",
      weekday: "short",
      day: "numeric",
    });
    this.dateFormat = new Intl.DateTimeFormat(language, { timeZone: "UTC", dateStyle: "medium" });
    this.language = language;
    this.longDayFormat = new Intl.DateTimeFormat(language, {
      timeZone: "UTC",
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  }

  /** Returns a time as the user is used to it. */
  time(value: string | number): string {
    return this.timeFormat.format(new Date(value));
  }

  /** Returns a calendar day like "Mon 28", without the punctuation of the language. */
  day(day: string): string {
    const parts = this.dayFormat.formatToParts(new Date(`${day}T00:00:00Z`));
    return (["weekday", "day"] as const)
      .map((type) => parts.find((part) => part.type === type)?.value.replace(/\.$/, ""))
      .join("\u00a0");
  }

  longDay(day: string): string {
    return this.longDayFormat.format(new Date(`${day}T00:00:00Z`));
  }

  /** Returns a calendar day with the year. */
  date(day: string): string {
    return this.dateFormat.format(new Date(`${day}T00:00:00Z`));
  }

  /** Returns a period like "20 – 26 Dec 2026", as short as the language allows. */
  period(first: string, last: string): string {
    return this.dateFormat.formatRange(
      new Date(`${first}T00:00:00Z`),
      new Date(`${last}T00:00:00Z`),
    );
  }

  /** Returns a number with the decimal separator of the language. */
  number(value: number, digits: number): string {
    return value.toLocaleString(this.language, { maximumFractionDigits: digits });
  }

  /** Returns a number with its unit as a word, like "7 months" or "1 week". */
  count(value: number, unit: "year" | "month" | "week" | "day"): string {
    return value.toLocaleString(this.language, { style: "unit", unit, unitDisplay: "long" });
  }

  /** Returns local time as "2026-12-28T13:05", the value of a date and time field. */
  local(value: string | number): string {
    const parts: Record<string, string> = {};
    for (const part of this.parts.formatToParts(new Date(value))) parts[part.type] = part.value;
    return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
  }

  /** Returns the calendar day of a point in time. */
  localDay(value: string | number): string {
    return this.local(value).slice(0, 10);
  }
}

/** Returns the minutes since midnight of a local time. */
export function minutesOfDay(local: string): number {
  return Number(local.slice(11, 13)) * 60 + Number(local.slice(14, 16));
}

/** Returns the day a number of days later. */
export function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Returns the number of days from one day to another. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

/** Returns the share of the day that has passed, 0 to 1. */
export function shareOfDay(local: string): number {
  return minutesOfDay(local) / DAY_MINUTES;
}
