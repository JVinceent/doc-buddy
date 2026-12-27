import "server-only";
import { type Spend, type ToCheck, NOT_CHECKED, checkAnswers, draftPlan, sampleCheck, sampleDraft } from "./ai";
import { ASKS, type CallKind, callSoFar, takeCall } from "./consult";
import { changeConsult, findConsult } from "./store";
import type { Consult } from "./types";

/**
 * AI work that goes on after a page has had its reply, so nobody waits on a frozen screen.
 * Each job always ends with something honest on the doctor's page.
 */
type Side = "patient" | "doctor";

/** The limit is kept with the consult, so it holds no matter which page asks. */
export const spendFrom =
  (side: Side, key: string, kind: CallKind): Spend =>
  async () => {
    let allowed = false;
    await changeConsult(side, key, (c) => {
      allowed = takeCall(c, kind);
    });
    return allowed;
  };

export async function writeDraft(doctorKey: string): Promise<void> {
  const c = await findConsult("doctor", doctorKey);
  if (!c || c.draft) return;
  // The simulated call is always the sample one, so the saved plan can stand in. It is labelled.
  const draft = (await draftPlan(callSoFar(c, Date.now()), spendFrom("doctor", doctorKey, "text"))) ?? sampleDraft();
  await changeConsult("doctor", doctorKey, (now) => {
    now.draft ??= draft;
  });
}

export async function checkRound(patientKey: string): Promise<void> {
  const c = await findConsult("patient", patientKey);
  if (!c) return;
  const { round } = c;
  const waiting = c.answers.filter((a) => a.round === round && a.check.result === "checking");
  // Danger words are the doctor's to read. Only "when would you get help?" may need them in its answer.
  const items = waiting.filter((a) => !a.danger || a.part === "help").map((a): ToCheck => {
    const before = c.answers.findLast((old) => old.part === a.part && old.round < round);
    const about = before && c.repeated ? { explainedAgain: c.repeated, earlierAnswer: before.text } : { question: ASKS[a.part] };
    return { part: a.part, round, answer: a.text, ...about };
  });
  const results = items.length ? await checkAnswers(callSoFar(c, Date.now()), items, spendFrom("patient", patientKey, "text")) : null;

  await changeConsult("patient", patientKey, (now: Consult) => {
    for (const a of now.answers) {
      if (a.round !== round || a.check.result !== "checking") continue;
      if (!items.some((item) => item.part === a.part)) a.check = NOT_CHECKED;
      else a.check = results ? (results.get(a.part) ?? NOT_CHECKED) : sampleCheck(a.part, round, a.text);
    }
  });
}
