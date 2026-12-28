import { addDays, manilaDay, shortDay } from "@/lib/day";
import type { DoctorView, Pain, Shared } from "@/lib/types";
import { AREA_NAMES } from "./labels";

/**
 * The 14 days on the doctor's summary. The demo has only one real day, so the days Mika wrote nothing
 * about are a made-up story. They are used nowhere else, and the README says that they are made up.
 */
const SAMPLE_MOODS = [2, 2, 1, 2, 2, 2, 3, 2, 3, 3, 3, 3, 4];
const SAMPLE_HOURS = [5, 4, 4.5, 5, 5, 5.5, 5, 6, 5.5, 6, 5.5, 6, 6];
/** By place in the 14 days, out of 10. */
const SAMPLE_NAUSEA: Record<number, number> = { 3: 4, 4: 3, 5: 2 };
const DAYS = 14;

/** Mika picks a range, so her own days are drawn at one point in it and named by the range. */
const HER_HOURS = [4, 5.5, 7];
const HER_NAMES = ["4 or less", "5 or 6", "7+"];

export type OneDay = {
  day: string;
  /** From notes she shared herself, not from the story. */
  own: boolean;
  mood: number | null;
  sleep: { hours: number; name: string } | null;
  /** null when she wrote nothing about it. */
  taken: boolean | null;
  nausea: number | null;
};

const isSaturday = (day: string) => new Date(day).getUTCDay() === 6;

/** Only the parts she shared. The made-up days follow the same choice, and give way to any day she wrote about. */
export function fortnight(shared: Shared): OneDay[] {
  const last = manilaDay(shared.at);
  const feelings = shared.moods || shared.sleeps;
  return Array.from({ length: DAYS }, (_, i) => {
    const day = addDays(last, i - DAYS + 1);
    const mood = shared.moods?.find((one) => one.day === day)?.level ?? null;
    const slept = shared.sleeps?.find((one) => one.day === day)?.hours;
    const taken = shared.doses?.find((one) => one.day === day)?.taken ?? null;
    const today = i === DAYS - 1;
    if (mood || slept || taken !== null || (today && !shared.story)) {
      return { day, own: true, mood, sleep: slept ? { hours: HER_HOURS[slept - 1], name: HER_NAMES[slept - 1] } : null, taken, nausea: null };
    }
    const hours = SAMPLE_HOURS[i];
    return {
      day,
      own: false,
      mood: feelings && !today ? SAMPLE_MOODS[i] : null,
      sleep: feelings && !today ? { hours, name: `${hours}` } : null,
      taken: shared.doses ? !isSaturday(day) : null,
      nausea: shared.pains ? (SAMPLE_NAUSEA[i] ?? null) : null,
    };
  });
}

const average = (all: number[]) => all.reduce((sum, one) => sum + one, 0) / all.length;

/** Fixed rules, no AI. What Mika noted herself comes before any trend. No diagnosis and no cause. */
export function headline(days: OneDay[], shared: Shared): string {
  if (shared.pains?.some((pain) => pain.urgent)) return "Mika noted something urgent.";
  const hers = days.filter((one) => one.own).at(-1);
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

/** Things to ask: her own notes first, then every question she saved. The story fills in up to three. */
export function worthAsking(days: OneDay[], shared: Shared | null, saved: DoctorView["saved"], name: string): string[] {
  const hers = days.filter((one) => one.own).at(-1);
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
  const questions = [...saved.map((q) => q.text), ...(shared?.questions ?? [])].map((text) => `${name} wants to ask: “${text}”`);
  if (shared?.story) return [...asks, ...storyAsks(days), ...(shared.questions ? [`${name} wants to ask about alcohol.`] : []), ...questions];
  asks.push(...questions);
  return [...asks, ...storyAsks(days).slice(0, Math.max(0, 3 - asks.length))];
}

/** What stands out in the made-up days. */
function storyAsks(days: OneDay[]): string[] {
  const asks: string[] = [];
  if (days.filter((one) => !one.own && one.taken === false).length === 2) asks.push("What happens on Saturdays? Both missed days were Saturdays.");
  const nausea = days.findLast((one) => one.nausea);
  if (nausea) asks.push(`Is the nausea gone? It was last noted on ${shortDay(nausea.day)}.`);
  return asks;
}

const longDay = new Intl.DateTimeFormat("en-PH", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });

/** One day in words, for a mouse, a tap or a screen reader. */
export function dayInWords({ day, own, mood, sleep, taken, nausea }: OneDay, shared: Shared): string {
  const feelings = mood || sleep ? [mood ? `mood ${mood} of 5` : "no mood noted", sleep ? `${sleep.name} hours of sleep` : "no sleep noted"] : ["no evening check-in yet"];
  const facts = [
    ...(shared.moods || shared.sleeps ? feelings : []),
    shared.doses && (taken ? "medicine taken" : taken === null ? "no medicine noted" : own ? "medicine noted for later" : "medicine missed"),
    nausea && `nausea ${nausea} of 10`,
  ];
  return `${longDay.format(new Date(day))}: ${facts.filter(Boolean).join(", ")}.`;
}
