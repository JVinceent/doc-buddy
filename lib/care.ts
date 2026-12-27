import "server-only";
import { NotNow, approvedPlan } from "./consult";
import { addDays, daysBetween, greeting, manilaDay, shortDay } from "./day";
import type { Approved, Consult, Day, Dose, Pain, Reminders, ShareChoice, Shared, TodayView } from "./types";
import { plain } from "./words";

const MAX_PAINS = 50;
const FIVE_MINUTES = 5 * 60 * 1000;

/** What Mika notes down after the call. All of it waits for approval, like the plan itself. */
function today(c: Consult, now: number): Day {
  if (!approvedPlan(c)) throw new NotNow();
  const day = manilaDay(now);
  let found = c.days.find((one) => one.day === day);
  if (!found) c.days.push((found = { day, dose: null, mood: null, sleep: null }));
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
  sleep(c: Consult, now: number, hours: number) {
    today(c, now).sleep = hours;
  },
  remind(c: Consult, choice: Reminders) {
    if (!approvedPlan(c)) throw new NotNow();
    c.reminders = choice;
  },
  pain(c: Consult, now: number, pain: Omit<Pain, "at">) {
    // An urgent one still has room when the ordinary notes are full.
    if (!approvedPlan(c) || c.pains.length >= (pain.urgent ? 2 * MAX_PAINS : MAX_PAINS)) throw new NotNow();
    const same = (old: Pain) => old.area === pain.area && old.level === pain.level && old.sign === pain.sign && now - old.at < FIVE_MINUTES;
    if (pain.urgent && c.pains.some((old) => old.urgent && same(old))) return;
    c.pains.push({ ...pain, at: now });
  },
  /** The doctor gets this copy and nothing newer, until Mika shares again. Sharing nothing takes it back. */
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
      sleeps: keep(pick.moods, all.sleeps),
    };
    c.shared = orNothing(shared);
    c.sharing = { at: now, pick };
  },
  /** Saves her switches. What she turns off leaves the doctor's page now. What she turns on waits until she shares. */
  choose(c: Consult, now: number, pick: ShareChoice) {
    if (!approvedPlan(c)) throw new NotNow();
    c.sharing = { at: now, pick };
    if (!c.shared) return;
    const { at, doses, moods, sleeps, pains, questions } = c.shared;
    c.shared = orNothing({
      at,
      doses: pick.doses ? doses : null,
      moods: pick.moods ? moods : null,
      pains: pick.pains ? pains : null,
      questions: pick.questions ? questions : null,
      sleeps: pick.moods ? (sleeps ?? null) : null,
    });
  },
  /** Everything she noted down herself, here and on the doctor's page. The plan stays. */
  erase(c: Consult) {
    if (!approvedPlan(c)) throw new NotNow();
    c.days = [];
    c.pains = [];
    c.questions = c.questions.filter((q) => !q.fromChat);
    c.shared = null;
  },
};

const orNothing = (shared: Shared) => (shared.doses || shared.moods || shared.sleeps || shared.pains || shared.questions ? shared : null);

/** Her switches the way she left them. All on at first, and a newer urgent note turns that one back on. She still sees it before sending. */
export function sharingNow(c: Consult): ShareChoice {
  if (!c.sharing) return { doses: true, moods: true, pains: true, questions: true };
  const { at, pick } = c.sharing;
  return { ...pick, pains: pick.pains || c.pains.some((pain) => pain.urgent && pain.at > at) };
}

export const remindersOf = (c: Consult): Reminders => c.reminders ?? { dose: true, mood: true, hide: false };

/** Everything Mika could share. The page shows her this, and sharing copies the parts she picks. */
export function shareable(c: Consult, now = Date.now()): { [K in keyof Shared]-?: NonNullable<Shared[K]> } {
  return {
    at: now,
    doses: c.days.flatMap(({ day, dose }) => (dose ? [{ day, taken: dose.value === "taken" }] : [])),
    moods: c.days.flatMap(({ day, mood }) => (mood ? [{ day, level: mood }] : [])),
    pains: [...c.pains.filter((pain) => pain.urgent), ...c.pains.filter((pain) => !pain.urgent)],
    questions: c.questions.filter((q) => q.fromChat).map((q) => q.text),
    sleeps: c.days.flatMap(({ day, sleep }) => (sleep ? [{ day, hours: sleep }] : [])),
  };
}

/** "Dec 23" when the plan has that date. When it only says two weeks, about that long after approval. */
function backOn({ plan, at }: Approved): string | null {
  const date = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}\b/.exec(plan.visit)?.[0];
  if (date) return date;
  return /\b(two|2|dalawang) (weeks|linggo)\b/.test(plain(plan.visit)) ? `about ${shortDay(addDays(manilaDay(at), 14))}` : null;
}

/** null until the doctor has approved the plan. */
export function todayView(c: Consult, now = Date.now()): TodayView | null {
  const approved = approvedPlan(c);
  if (!approved) return null;
  const day = c.days.find((one) => one.day === manilaDay(now));
  const remind = remindersOf(c);
  return {
    hello: `${approved.story?.hello ?? greeting(now)}, Mika`,
    medicine: remind.hide ? null : (approved.story?.medicine ?? approved.plan.medicine),
    dose: day?.dose ?? null,
    mood: day?.mood ?? null,
    sleep: day?.sleep ?? null,
    dayNumber: approved.story?.day ?? daysBetween(manilaDay(approved.at), manilaDay(now)) + 1,
    back: backOn(approved),
    remind,
  };
}
