/**
 * Calculations on sleep phases, without any user interface.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { type Clock, addDays, shareOfDay } from "./time";
import type { SleepPhase, SleepType } from "./types";

/** Returns the time slept in seconds, until now while the child is asleep. */
export function netSeconds(phase: SleepPhase, now: number): number {
  const gross = (phase.end ? Date.parse(phase.end) : now) - Date.parse(phase.start);
  const awake = phase.interruptions.reduce((sum, item) => sum + item.duration, 0);
  return Math.max(0, gross / 1000 - awake);
}

/** A bar in the timeline of one day. Positions are shares of the day, 0 to 1. */
export interface Segment {
  phase: SleepPhase;
  type: SleepType;
  from: number;
  to: number;
  interruptions: { from: number; to: number }[];
}

/**
 * Returns the bars of a calendar day.
 *
 * Positions follow the clock on the wall. When the clocks change, a bar is an
 * hour longer or shorter, but the labels of the axis are right.
 */
export function segmentsOfDay(
  phases: SleepPhase[],
  day: string,
  clock: Clock,
  now: number,
): Segment[] {
  /** Limits a period to the day. Returns null if nothing is left. */
  const clip = (start: number, end: number): { from: number; to: number } | null => {
    const localStart = clock.local(start);
    const localEnd = clock.local(end);
    const startDay = localStart.slice(0, 10);
    const endDay = localEnd.slice(0, 10);
    if (startDay > day || endDay < day) return null;
    const from = startDay < day ? 0 : shareOfDay(localStart);
    const to = endDay > day ? 1 : shareOfDay(localEnd);
    // The clock shows whole minutes, so a short sleep can end in the minute of its start.
    // It has no length then, but stays in the list, where it can be changed and deleted.
    // The same goes for an end that seems to be earlier when the clocks are set back.
    if (startDay === day) return { from, to: Math.max(from, to) };
    return to > from ? { from, to } : null;
  };

  const segments: Segment[] = [];
  for (const phase of phases) {
    const bar = clip(Date.parse(phase.start), phase.end ? Date.parse(phase.end) : now);
    if (!bar) continue;
    const interruptions = phase.interruptions
      .map((item) => clip(Date.parse(item.at), Date.parse(item.at) + item.duration * 1000))
      .filter((item) => item !== null)
      .map((item) => ({ from: item.from, to: Math.min(item.to, bar.to) }))
      .filter((item) => item.to > item.from);
    segments.push({ phase, type: phase.type, ...bar, interruptions });
  }
  return segments;
}

/** Location of a new sleep. The server uses the same one. */
export const DEFAULT_LOCATION = "bed";

/** Values of the form. Empty texts stand for missing values. */
export interface Draft {
  type: SleepType | "";
  start: string;
  end: string;
  laidDown: string;
  interruptions: DraftInterruption[];
  location: string;
  caregiver: string;
  note: string;
}

export interface DraftInterruption {
  /** Missing for a new interruption. */
  id?: string;
  /** Time of day, like "02:15". */
  time: string;
  minutes: string;
}

/** Returns the values of the form for a sleep phase. */
export function toDraft(phase: SleepPhase, clock: Clock): Draft {
  return {
    type: phase.type,
    start: clock.local(phase.start),
    end: phase.end ? clock.local(phase.end) : "",
    laidDown: phase.laid_down ? clock.local(phase.laid_down) : "",
    interruptions: phase.interruptions.map((item) => ({
      id: item.id,
      time: clock.local(item.at).slice(11),
      minutes: String(Math.round((item.duration / 60) * 10) / 10),
    })),
    location: phase.location ?? "",
    // A deleted caregiver has no ID that the settings know, but keeps the label
    caregiver: phase.caregiver_id ?? phase.caregiver_label ?? "",
    note: phase.note ?? "",
  };
}

/**
 * Returns the fields of the action that differ from the original.
 *
 * The form shows whole minutes, the records have seconds. Sending unchanged
 * times would round them and could make neighbouring phases overlap.
 */
export function changedFields(
  draft: Draft,
  original: Draft | null,
  phase: SleepPhase | null,
): Record<string, unknown> {
  const fields: Record<string, unknown> = {};
  if (draft.type !== (original?.type ?? "") && draft.type) fields.type = draft.type;
  if (draft.start !== original?.start) fields.start = draft.start;
  if (draft.end !== (original?.end ?? "")) fields.end = draft.end || null;
  if (draft.laidDown !== (original?.laidDown ?? "")) fields.laid_down = draft.laidDown || null;
  // Without a location, a new sleep takes place in bed
  if (draft.location !== (original?.location ?? DEFAULT_LOCATION))
    fields.location = draft.location || null;
  if (draft.note.trim() !== (original?.note ?? "")) fields.note = draft.note.trim() || null;
  if (draft.caregiver !== (original?.caregiver ?? "")) fields.caregiver = draft.caregiver || null;
  if (JSON.stringify(draft.interruptions) !== JSON.stringify(original?.interruptions ?? [])) {
    fields.interruptions = draft.interruptions.map((item) => {
      const old = original?.interruptions.find((entry) => entry.id === item.id);
      const saved = phase?.interruptions.find((entry) => entry.id === item.id);
      // The records know the seconds of the start, the form does not
      const atStart =
        phase && draft.start === original?.start && item.time === draft.start.slice(11);
      const at = atStart ? phase.start : timeAfter(draft.start, item.time);
      return {
        ...(item.id === undefined ? {} : { id: item.id }),
        at: saved && old?.time === item.time ? saved.at : at,
        duration:
          saved && old?.minutes === item.minutes ? saved.duration / 60 : Number(item.minutes),
      };
    });
  }
  return fields;
}

/** Returns the first point in local time after the start with a time of day. */
export function timeAfter(start: string, time: string): string {
  const day = start.slice(0, 10);
  return `${time < start.slice(11, 16) ? addDays(day, 1) : day}T${time}`;
}
