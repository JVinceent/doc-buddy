import "server-only";
import { NOT_CHECKED, sampleCheck, sampleDraft, sampleMode } from "./ai";
import { hasOpenQuestion, linesSaid, nextChangeIn, notesTaken, sayAgain, skipToEnd, syncClock } from "./clock";
import { type Danger, dangerIn, hasDangerWords } from "./safety";
import { PLAN_SAID_AFTER, SAMPLE_AGAIN, SAMPLE_ANSWERS, SAMPLE_CALL, SAMPLE_PLAN, SAMPLE_QUESTION, SAMPLE_REPLY, earlierPlan } from "./sample-consult";
import {
  type Approved,
  type CallNote,
  type CallView,
  type Check,
  type Consult,
  type DoctorView,
  type Line,
  type Part,
  PARTS,
  type PatientView,
  type PlanText,
  type Question,
} from "./types";
import { visitWhen } from "./visit";
import { sameWords } from "./words";

/** The consult is not at a point where this can happen. */
export class NotNow extends Error {}

const allow = (ok: boolean) => {
  if (!ok) throw new NotNow();
};

/** An answer stays on screen this long before the call goes on. */
const ANSWER_HOLD = 5000;

const MAX_QUESTIONS = 100;

/** AI calls for one demo: at most 25, and at most 8 of them in Chat. */
const MAX_CALLS = 25;
const MAX_CHAT_CALLS = 8;
/** Before approval, speech stops here, so there is always enough left to check Mika's answers. */
const SPEECH_STOPS_AT = 18;

export type CallKind = "text" | "chat" | "speech";

/** Counts one AI call. False means the consult has used its share. */
export function takeCall(c: Consult, kind: CallKind): boolean {
  if (c.calls.all >= (kind === "speech" && c.stage !== "approved" ? SPEECH_STOPS_AT : MAX_CALLS)) return false;
  if (kind === "chat" && c.calls.chat >= MAX_CHAT_CALLS) return false;
  c.calls.all += 1;
  if (kind === "chat") c.calls.chat += 1;
  return true;
}

/** What has been said, with the doctor's answers to Mika's questions at the end. */
export function callSoFar(c: Consult, now: number): Line[] {
  const lines = SAMPLE_CALL.slice(0, linesSaid(c, now)).map(({ who, text }) => ({ who, text }));
  const answers = c.questions.flatMap((q): Line[] =>
    q.status === "answered" && q.answer ? [{ who: "mia", text: q.text }, { who: "doctor", text: q.answer }] : [],
  );
  return [...lines, ...answers];
}

/** Mika can speak wherever she can write. */
export const canSpeak = (c: Consult) => c.stage === "call" || c.stage === "explain" || approvedPlan(c) !== null;

/** Changes whenever the consult moves on. */
function moment(c: Consult, now: number): string {
  if (c.stage === "call") return `line:${linesSaid(c, now)}`;
  return c.stage === "explain" ? askingId(c) : c.stage;
}

/** Which question Mika is on, so an answer can never land on a different one. */
const askingId = (c: Consult) => `${c.round}-${c.asking[0]}`;

/** What Doc Buddy says. She asks for help with her notes, and never tests Mika. */
export const ASKS: Record<Part, string> = {
  medicine: "How will you take your medicine, and until when?",
  help: "When should you get help right away?",
  visit: "When will you talk to Doc again?",
};

/** A note as one sentence. */
const inOneLine = ({ say, when }: CallNote) => `${say} ${when[0].toLowerCase()}${when.slice(1)}.`;

/* ---------- What each side can do ---------- */

/** How every consult begins: nobody has agreed, nothing is written and nothing is approved. */
export const freshConsult = () =>
  ({
    stage: "agree",
    doctorAgreed: false,
    patientAgreed: null,
    startedAt: null,
    pausedSince: null,
    resumeAt: null,
    pausedMs: 0,
    skippedMs: 0,
    patientPaused: false,
    draft: null,
    round: 0,
    asking: [],
    answers: [],
    repeated: null,
    approved: null,
    aiSince: null,
  }) satisfies Partial<Consult>;

function startWhenBothAgree(c: Consult, now: number) {
  if (!c.doctorAgreed || c.patientAgreed !== true) return;
  c.stage = "call";
  c.startedAt = now;
}

export const patientCan = {
  /**
   * Starts another consult after the last one was approved or declined. One that is going on just goes on.
   * She keeps the plan she has, and the new one waits for approval like any other.
   */
  start(c: Consult) {
    if (c.stage !== "approved" && c.patientAgreed !== false) return;
    if (c.stage === "approved") c.earlier = c.approved;
    c.questions = c.questions.filter((q) => q.fromChat);
    Object.assign(c, freshConsult());
  },
  agree(c: Consult, now: number) {
    allow(c.stage === "agree" && c.patientAgreed === null);
    c.patientAgreed = true;
    startWhenBothAgree(c, now);
  },
  /** Saying no is final. Nothing after this can start the call. */
  decline(c: Consult) {
    allow(c.stage === "agree" && c.patientAgreed === null);
    c.patientAgreed = false;
  },
  pause(c: Consult, now: number) {
    allow(c.stage === "call");
    c.patientPaused = true;
    syncClock(c, now);
  },
  resume(c: Consult, now: number) {
    allow(c.stage === "call");
    c.patientPaused = false;
    syncClock(c, now);
  },
  skip,
  /** The call is ending on her side too, so the rest of the captions count as said. */
  wrapUp(c: Consult, now: number) {
    skip(c, now);
    wrapUp(c, now);
  },
  ask(c: Consult, now: number, text: string) {
    allow((c.stage === "call" || c.stage === "explain") && !hasOpenQuestion(c));
    c.questions.push({
      id: String(c.questions.length + 1),
      text,
      status: "open",
      answer: null,
      danger: hasDangerWords(text),
      moment: null,
    });
    syncClock(c, now);
  },
  /** One tap under a note, for when she is too shy to say it. The words are the doctor's own, so no danger rule runs on them. */
  unsure(c: Consult, now: number, number: number) {
    const note = Number.isInteger(number) ? notesTaken(c, now)[number] : undefined;
    allow(c.stage === "call" && !hasOpenQuestion(c) && note !== undefined);
    c.questions.push({
      id: String(c.questions.length + 1),
      text: `Can you explain this again? ${inOneLine(note!)}`,
      status: "open",
      answer: null,
      danger: false,
      note: number,
      moment: null,
    });
    syncClock(c, now);
  },
  /** `id` is the question she was looking at, so sending twice can't answer the next one. */
  answer(c: Consult, id: string, text: string) {
    allow(c.stage === "explain" && !hasOpenQuestion(c) && id === askingId(c));
    const part = c.asking.shift()!;
    // The sample's own words get their saved result, so the demo always reads the same. A second try only fits it after the sample's line.
    const saved = c.round === 1 || c.repeated === SAMPLE_AGAIN ? sampleCheck(part, c.round, text) : NOT_CHECKED;
    const check: Check = saved.sample || sampleMode() ? saved : { result: "checking", title: null, suggestion: null, sample: false };
    c.answers.push({ part, round: c.round, text, danger: hasDangerWords(text), check });
    if (!c.asking.length) {
      c.stage = "review";
      c.aiSince = Date.now();
    }
  },
  /** Keeps a question from Chat, for Mika to share later. Asking twice saves it once. */
  save(c: Consult, text: string) {
    allow(approvedPlan(c) !== null && c.questions.length < MAX_QUESTIONS);
    if (c.questions.some((q) => q.status === "saved" && sameWords(q.text, text))) return;
    c.questions.push({ id: String(c.questions.length + 1), text, status: "saved", answer: null, danger: false, fromChat: true, moment: null });
  },
};

export const doctorCan = {
  agree(c: Consult, now: number) {
    allow(c.stage === "agree" && !c.doctorAgreed && c.patientAgreed !== false);
    c.doctorAgreed = true;
    startWhenBothAgree(c, now);
  },
  skip,
  reply(c: Consult, now: number, id: string, text: string) {
    const question = openQuestion(c, id);
    question.status = "answered";
    question.answer = text;
    question.moment = moment(c, now);
    syncClock(c, now, ANSWER_HOLD);
  },
  later(c: Consult, now: number, id: string) {
    const question = openQuestion(c, id);
    question.status = "saved";
    question.moment = moment(c, now);
    syncClock(c, now);
  },
  wrapUp,
  /** The doctor explains one part again, and Doc Buddy asks Mika about that part only. */
  repeat(c: Consult, part: string, text: string) {
    allow(c.stage === "review" && isPart(part) && !stillChecking(c));
    c.stage = "explain";
    c.round += 1;
    c.asking = [part as Part];
    c.repeated = text;
  },
  /** An empty recap leaves it out. */
  edit(c: Consult, text: PlanText, talked?: string) {
    allow(c.stage === "review" && c.draft !== null);
    c.draft!.text = text;
    if (talked !== undefined) c.draft!.talked = talked;
  },
  /** Saves a fixed copy. No action changes it afterwards, and it can only happen once. */
  approve(c: Consult, now: number) {
    allow(c.stage === "review" && c.draft !== null && c.approved === null && !stillChecking(c));
    allow(PARTS.every((part) => c.draft!.text[part].trim() !== ""));
    c.approved = {
      plan: { ...c.draft!.text },
      asked: c.questions.flatMap((q) => (q.status === "answered" && q.answer ? [{ question: q.text, answer: q.answer }] : [])),
      by: "Dra. Cruz",
      at: now,
      ...(c.draft!.talked?.trim() && { talked: c.draft!.talked.trim() }),
    };
    c.stage = "approved";
  },
};

/** AI work takes at most about 30 seconds. After this long it is not coming. */
const AI_GIVES_UP = 60_000;

/** So the doctor is never stuck: the labelled sample plan, and answers left for her to compare. */
export function settleLate(c: Consult, now: number): void {
  if (!c.aiSince || now - c.aiSince < AI_GIVES_UP) return;
  c.draft ??= sampleDraft();
  if (c.stage !== "review") return;
  for (const a of c.answers) if (a.check.result === "checking") a.check = NOT_CHECKED;
}

const stillChecking = (c: Consult) => c.answers.some((a) => a.check.result === "checking");

const isPart = (part: string): part is Part => (PARTS as readonly string[]).includes(part);

function skip(c: Consult, now: number) {
  allow(c.stage === "call" && !c.patientPaused && !hasOpenQuestion(c));
  skipToEnd(c, now);
}

/** Ends the call and starts the three questions, from either side. */
function wrapUp(c: Consult, now: number) {
  allow(canWrapUp(c, now));
  c.stage = "explain";
  c.draft = sampleMode() ? sampleDraft() : null;
  c.aiSince = now;
  c.round = 1;
  c.asking = [...PARTS];
}

function openQuestion(c: Consult, id: string): Question {
  const question = c.questions.find((q) => q.id === id && q.status === "open");
  if (!question) throw new NotNow();
  return question;
}

/** Mika can't explain a plan she hasn't heard, so all of it must have been said. */
function canWrapUp(c: Consult, now: number): boolean {
  return c.stage === "call" && !c.patientPaused && !hasOpenQuestion(c) && linesSaid(c, now) >= PLAN_SAID_AFTER;
}

/* ---------- What each side can see ---------- */

/** The question that was settled a moment ago, until the consult moves on. */
function justSettled(c: Consult, now: number, status: Question["status"]): Question | null {
  const last = c.questions.at(-1);
  return last?.status === status && last.moment === moment(c, now) ? last : null;
}

function callView(c: Consult, now: number): CallView | null {
  if (c.stage !== "call") return null;
  const said = SAMPLE_CALL.slice(0, linesSaid(c, now)).map(({ who, text }) => ({ who, text }));
  const answer = justSettled(c, now, "answered")?.answer;
  return {
    said,
    caption: answer ? { who: "doctor", text: answer } : (said.at(-1) ?? null),
    heard: PARTS.filter((part) => said.length >= SAMPLE_PLAN[part].line),
    notes: notesTaken(c, now),
    done: said.length === SAMPLE_CALL.length,
    paused: c.patientPaused,
  };
}

function askingView(c: Consult): PatientView["asking"] {
  if (c.stage !== "explain") return null;
  const part = c.asking[0];
  const again = c.round > 1;
  const total = again ? 1 : PARTS.length;
  const number = total - c.asking.length + 1;
  const opening = again ? "Let’s clear this up, so my notes are right." : number === 1 ? "Mika, before the call ends, tell me in your own words." : "Thanks, I wrote it down.";
  return {
    id: askingId(c),
    opening,
    words: ASKS[part],
    number,
    total,
    sample: SAMPLE_ANSWERS[part][again ? "again" : "first"],
  };
}

/** The approved copy, or null while Mika still has to wait. This is the only way to it. During a new consult it is her earlier plan. */
export function approvedPlan(c: Consult): Approved | null {
  const plan = c.stage === "approved" ? c.approved : (c.earlier ?? null);
  // A demo started before the notes had a recap gets the sample as it is now, with the same dates.
  return plan?.story && !plan.talked ? earlierPlan(plan.at + 5 * 86_400_000) : plan;
}

/** Which Help now to offer quietly. A body emergency comes first. */
function helpFor(texts: string[]): Danger | null {
  if (!texts.length) return null;
  return texts.some((text) => dangerIn(text) === "body") ? "body" : "self";
}

/** Everything Mika's side may know. Build it field by field, and never pass the consult through. */
export function patientView(c: Consult, now = Date.now()): PatientView {
  return {
    stage: c.stage,
    sampleMode: sampleMode(),
    doctorAgreed: c.doctorAgreed,
    patientAgreed: c.patientAgreed,
    call: callView(c, now),
    asking: askingView(c),
    doctorSays: c.stage === "explain" ? [c.repeated, justSettled(c, now, "answered")?.answer].filter((line) => !!line) as string[] : [],
    sampleQuestion: SAMPLE_QUESTION,
    openQuestion: c.questions.find((q) => q.status === "open")?.text ?? null,
    savedQuestion: justSettled(c, now, "saved")?.text ?? null,
    offerHelp: helpFor([...c.questions, ...c.answers].filter((said) => said.danger).map((said) => said.text)),
    hasPlan: approvedPlan(c) !== null,
    nextInMs: nextChangeIn(c, now),
  };
}

/** The next visit Mika named. Her sample answer goes with the sample call, so it needs no draft. */
function visitKnown(c: Consult, now: number): string | null {
  const sample = c.answers.findLast((a) => a.part === "visit")?.check.sample;
  const visit = sample ? SAMPLE_PLAN.visit.text : c.draft?.text.visit;
  return visit ? visitWhen(visit, now) : null;
}

export function doctorView(c: Consult, now = Date.now()): DoctorView {
  settleLate(c, now);
  const open = c.questions.find((q) => q.status === "open");
  return {
    stage: c.stage,
    sampleMode: sampleMode(),
    doctorAgreed: c.doctorAgreed,
    patientAgreed: c.patientAgreed,
    call: callView(c, now),
    canWrapUp: canWrapUp(c, now),
    openQuestion: open
      ? {
          id: open.id,
          text: open.text,
          danger: open.danger,
          unsure: open.note === undefined ? null : open.text.slice(open.text.indexOf("?") + 2),
          sampleAnswer: open.note !== undefined ? sayAgain(open.note) : sameWords(open.text, SAMPLE_QUESTION) ? SAMPLE_REPLY : null,
        }
      : null,
    answered: c.questions
      .filter((q) => q.status === "answered")
      .map((q) => ({ text: q.text, answer: q.answer ?? "", danger: q.danger })),
    saved: c.questions.filter((q) => q.status === "saved" && !q.fromChat).map((q) => ({ text: q.text, danger: q.danger })),
    review: PARTS.flatMap((part) => {
      const last = c.answers.findLast((a) => a.part === part);
      if (!last) return [];
      // Her second answer is compared with the same words as her first.
      const said = c.answers.findLast((a) => a.part === part && a.check.said)?.check.said;
      return [{ part, said: said ?? c.draft?.said[part] ?? "", answer: last.text, danger: last.danger, check: last.check }];
    }),
    round: c.round,
    askedAgain: c.round > 1 ? (c.answers.at(-1)?.part ?? null) : null,
    visitWhen: visitKnown(c, now),
    draft: c.draft,
    approved: approvedPlan(c),
    shared: c.shared,
    nextInMs: nextChangeIn(c, now),
  };
}
