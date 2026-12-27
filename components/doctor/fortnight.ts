import { addDays, daysBetween, manilaDay, shortDay } from "@/lib/day";
import type { DoctorView, Pain, Shared } from "@/lib/types";
import { AREA_NAMES } from "./labels";

/**
 * The 14 days on the doctor's summary. The demo has only one real day, so the days before the plan
 * was approved are made up here. They are used nowhere else, and the chart says which days they are.
 */
const SAMPLE_MOODS = [2, 2, 1, 2, 2, 2, 3, 2, 3, 3, 3, 3, 4];
const SAMPLE_HOURS = [5, 4, 4.5, 5, 5, 5.5, 5, 6, 5.5, 6, 5.5, 6, 6];
const DAYS = 14;

/** Mika picks a range, so her own days are drawn at one point in it and named by the range. */
const HER_HOURS = [4, 5.5, 7];
const HER_NAMES = ["4 or less", "5 or 6", "7+"];

export type OneDay = {
  day: string;
  sample: boolean;
  mood: number | null;
  sleep: { hours: number; name: string } | null;
  /** null when she wrote nothing about it. */
  taken: boolean | null;
};

const isSaturday = (day: string) => new Date(day).getUTCDay() === 6;

/** Only the parts she shared. The made-up days follow the same choice. */
export function fortnight(shared: Shared, approvedAt: number): OneDay[] {
  const start = manilaDay(approvedAt);
  const last = manilaDay(shared.at);
  const moods = shared.moods || shared.sleeps;
  return Array.from({ length: DAYS }, (_, i) => {
    const day = addDays(last, i - DAYS + 1);
    if (daysBetween(start, day) < 0) {
      const hours = SAMPLE_HOURS[i];
      return { day, sample: true, mood: moods ? SAMPLE_MOODS[i] : null, sleep: moods ? { hours, name: `${hours}` } : null, taken: shared.doses ? !isSaturday(day) : null };
    }
    const slept = shared.sleeps?.find((one) => one.day === day)?.hours;
    return {
      day,
      sample: false,
      mood: shared.moods?.find((one) => one.day === day)?.level ?? null,
      sleep: slept ? { hours: HER_HOURS[slept - 1], name: HER_NAMES[slept - 1] } : null,
      taken: shared.doses?.find((one) => one.day === day)?.taken ?? null,
    };
  });
}

const average = (all: number[]) => all.reduce((sum, one) => sum + one, 0) / all.length;

/** Fixed rules, no AI. What Mika noted herself comes before any trend. No diagnosis and no cause. */
export function headline(days: OneDay[], shared: Shared): string {
  if (shared.pains?.some((pain) => pain.urgent)) return "Mika noted something urgent.";
  const hers = days.filter((one) => !one.sample).at(-1);
  const said: string[] = [];

  const moods = days.flatMap((one) => one.mood ?? []);
  if (hers?.mood && hers.mood <= 2) said.push("Mood is heavy today.");
  else if (moods.length >= 8) {
    const change = average(moods.slice(-4)) - average(moods.slice(0, 4));
    said.push(change >= 0.75 ? "Mood is slowly lifting." : change <= -0.75 ? "Mood is slowly getting heavier." : "Mood is about the same.");
  }

  const hours = days.flatMap((one) => one.sleep?.hours ?? []);
  if (hers?.sleep?.hours === HER_HOURS[0]) said.push("Sleep was short last night.");
  else if (hours.length >= 7) said.push(average(hours.slice(-7)) < 6.5 ? "Sleep is still short." : "Sleep is steady.");

  if (!said.length && shared.doses) said.push(`Medicine noted on ${days.filter((one) => one.taken).length} of ${DAYS} days.`);
  return said.join(" ") || "What Mika shared with you";
}

const painAsk = ({ area, at, urgent }: Pain) => {
  const place = area === "whole" ? "pain all over" : `${AREA_NAMES[area].toLowerCase()} pain`;
  return urgent ? `How is the ${place} now? It was urgent on ${shortDay(manilaDay(at))}.` : `Is the ${place} gone? It was noted on ${shortDay(manilaDay(at))}.`;
};

/** Things to ask, from her own notes first, then every question she saved. */
export function worthAsking(days: OneDay[], shared: Shared | null, saved: DoctorView["saved"]): string[] {
  const hers = days.filter((one) => !one.sample).at(-1);
  const asks: string[] = [];
  const places = new Set<Pain["area"]>();
  for (const pain of [...(shared?.pains ?? [])].sort((a, b) => Number(!!b.urgent) - Number(!!a.urgent) || b.at - a.at)) {
    if (places.has(pain.area)) continue;
    places.add(pain.area);
    asks.push(painAsk(pain));
  }
  if (hers?.mood && hers.mood <= 2) asks.push(`How is she feeling now? She noted a mood of ${hers.mood} of 5 today.`);
  if (hers?.sleep?.hours === HER_HOURS[0]) asks.push("How is she sleeping? She noted 4 hours or less last night.");
  if (hers?.taken === false) asks.push("Did she take her medicine later today? She noted “later”.");
  for (const text of [...saved.map((q) => q.text), ...(shared?.questions ?? [])]) asks.push(`Mika wants to ask: “${text}”`);
  if (asks.length < 3 && days.some((one) => one.sample && one.taken === false)) {
    asks.push("Sample days: what happens on Saturdays? The days with no medicine were Saturdays.");
  }
  return asks;
}

const longDay = new Intl.DateTimeFormat("en-PH", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });

/** One day in words, for a mouse, a tap or a screen reader. */
export function dayInWords({ day, sample, mood, sleep, taken }: OneDay, shared: Shared): string {
  const facts = [
    (shared.moods || shared.sleeps) && (mood ? `mood ${mood} of 5` : "no mood noted"),
    (shared.moods || shared.sleeps) && (sleep ? `${sleep.name} hours of sleep` : "no sleep noted"),
    shared.doses && (taken ? "medicine taken" : taken === false && !sample ? "medicine noted for later" : "no medicine noted"),
  ];
  return `${longDay.format(new Date(day))}${sample ? " (sample)" : ""}: ${facts.filter(Boolean).join(", ")}.`;
}

/** Which days are made up. */
export function sampleNote(days: OneDay[]): string {
  const real = days.filter((one) => !one.sample);
  return real.length === 1 ? "Sample days, except today" : `Sample days before ${shortDay(real[0].day)}`;
}
