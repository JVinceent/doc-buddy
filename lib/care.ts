import "server-only";
import { NotNow, approvedPlan } from "./consult";
import { greeting, manilaDay } from "./day";
import type { Consult, Day, Dose, Pain, ShareChoice, Shared, TodayView } from "./types";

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
  /** The doctor gets this copy and nothing newer, until Mia shares again. Sharing nothing takes it back. */
  share(c: Consult, now: number, pick: ShareChoice) {
    if (!approvedPlan(c)) throw new NotNow();
    const all = shareable(c, now);
    const keep = <T extends unknown[]>(picked: boolean, list: T) => (picked && list.length ? structuredClone(list) : null);
    const shared: Shared = {
      at: now,
      doses: keep(pick.doses, all.doses),
      moods: keep(pick.moods, all.moods),
      pains: keep(pick.pains, all.pains),
      questions: keep(pick.questions, all.questions),
    };
    c.shared = shared.doses || shared.moods || shared.pains || shared.questions ? shared : null;
  },
};

/** Everything Mia could share. The page shows her this, and sharing copies the parts she picks. */
export function shareable(c: Consult, now = Date.now()): { [K in keyof Shared]: NonNullable<Shared[K]> } {
  return {
    at: now,
    doses: c.days.flatMap(({ day, dose }) => (dose ? [{ day, taken: dose.value === "taken" }] : [])),
    moods: c.days.flatMap(({ day, mood }) => (mood ? [{ day, level: mood }] : [])),
    pains: c.pains,
    questions: c.questions.filter((q) => q.fromChat).map((q) => q.text),
  };
}

/** null until the doctor has approved the plan. */
export function todayView(c: Consult, now = Date.now()): TodayView | null {
  const approved = approvedPlan(c);
  if (!approved) return null;
  const day = c.days.find((one) => one.day === manilaDay(now));
  return { hello: `${greeting(now)}, Mia`, medicine: approved.plan.medicine, visit: approved.plan.visit, by: approved.by, dose: day?.dose ?? null, mood: day?.mood ?? null };
}
