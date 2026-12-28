import "server-only";
import { type Spend, type ToCheck, NOT_CHECKED, checkOne, draftPlan, sampleDraft } from "./ai";
import { ASKS, type CallKind, callSoFar, explained, goOnIfClear, nameOf, takeCall } from "./consult";
import { changeConsult, loadConsult } from "./store";
import { named } from "./words";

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
  const c = await loadConsult("doctor", doctorKey);
  if (!c || c.draft) return;
  // The simulated call is always the sample one, so the saved plan can stand in. It is labelled.
  const draft = (await draftPlan(callSoFar(c), spendFrom("doctor", doctorKey, "text"))) ?? sampleDraft();
  await changeConsult("doctor", doctorKey, (now) => {
    now.draft ??= draft;
  });
}

/** Checks Mika's newest answer, one at a time, so the doctor sees a mix-up while they are still talking about it. */
export async function checkAnswer(patientKey: string): Promise<void> {
  const c = await loadConsult("patient", patientKey);
  const last = c?.answers.at(-1);
  if (!c || last?.check.result !== "checking") return;
  const { part, round, text } = last;
  const before = c.answers.findLast((old) => old.part === part && old.round < round);
  const explainedAgain = explained(c);
  const item: ToCheck = { part, answer: text, ...(before && explainedAgain ? { explainedAgain, earlierAnswer: before.text } : { question: ASKS[part] }) };
  // Danger words are the doctor's to read. Only "when would you get help?" may need them in its answer.
  const check = last.danger && part !== "help" ? null : await checkOne(callSoFar(c), item, spendFrom("patient", patientKey, "text"));

  await changeConsult("patient", patientKey, (now) => {
    const same = now.answers.findLast((a) => a.part === part && a.round === round);
    if (same?.check.result !== "checking") return;
    const name = nameOf(now);
    same.check = check ? { ...check, title: check.title && named(check.title, name), suggestion: check.suggestion && named(check.suggestion, name) } : NOT_CHECKED;
    goOnIfClear(now);
  });
}
