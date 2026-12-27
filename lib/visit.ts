import { addDays, daysBetween, manilaDay, shortDay } from "./day";
import type { NextVisit, PlanText } from "./types";
import { plain } from "./words";

/** The date in the plan. When it only says two weeks, about that long after approval. */
export function nextVisit({ plan, at }: { plan: Pick<PlanText, "visit">; at: number }, now: number): NextVisit | null {
  const start = manilaDay(at);
  const named = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})\b/.exec(plan.visit);
  const about = !named && /\b(two|2|dalawang) (weeks|linggo)\b/.test(plain(plan.visit));
  if (!named && !about) return null;
  let day = addDays(start, 14);
  if (named) {
    const month = "JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(named[1]) / 3 + 1;
    const end = `-${String(month).padStart(2, "0")}-${named[2].padStart(2, "0")}`;
    if (Number.isNaN(Date.parse(`2028${end}`))) return null;
    // The plan has no year, so it is the first such date after approval.
    const year = Number(start.slice(0, 4));
    day = `${year}${end}` >= start ? `${year}${end}` : `${year + 1}${end}`;
  }
  const today = manilaDay(now);
  const wait = daysBetween(start, day);
  return { day: shortDay(day), left: daysBetween(today, day), done: wait > 0 ? Math.min(1, Math.max(0, daysBetween(start, today) / wait)) : 1, about };
}

/** "Jan 5 at 4:00 PM", as far as the plan says it. */
export function visitWhen(visit: string, now: number): string | null {
  const day = nextVisit({ plan: { visit }, at: now }, now)?.day;
  const time = /\b\d{1,2}(:\d{2})? ?[AP]M\b/i.exec(visit)?.[0];
  return day ? (time ? `${day} at ${time}` : day) : null;
}
