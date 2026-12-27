import "server-only";
import { NotNow, approvedPlan } from "./consult";
import { greeting, manilaDay } from "./day";
import type { Consult, Day, Dose, Pain, TodayView } from "./types";

const MAX_PAINS = 50;

/** What Mia notes down after the call. All of it waits for approval, like the plan itself. */
function today(c: Consult, now: number): Day {
  if (!approvedPlan(c)) throw new NotNow();
  const day = manilaDay(now);
  let found = c.days.find((one) => one.day === day);
  if (!found) c.days.push((found = { day, dose: null, mood: null }));
  return found;
}

export const careCan = {
  /** null takes the note back. */
  dose(c: Consult, now: number, value: Dose["value"] | null) {
    today(c, now).dose = value && { value, at: now };
  },
  mood(c: Consult, now: number, level: number) {
    today(c, now).mood = level;
  },
  pain(c: Consult, now: number, pain: Omit<Pain, "at">) {
    if (!approvedPlan(c) || c.pains.length >= MAX_PAINS) throw new NotNow();
    c.pains.push({ ...pain, at: now });
  },
};

/** null until the doctor has approved the plan. */
export function todayView(c: Consult, now = Date.now()): TodayView | null {
  const approved = approvedPlan(c);
  if (!approved) return null;
  const day = c.days.find((one) => one.day === manilaDay(now));
  return { hello: `${greeting(now)}, Mia`, medicine: approved.plan.medicine, visit: approved.plan.visit, by: approved.by, dose: day?.dose ?? null, mood: day?.mood ?? null };
}
