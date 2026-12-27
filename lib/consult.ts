import "server-only";
import { hasOpenQuestion, linesSaid, nextCaptionIn, skipToEnd, syncClock } from "./clock";
import { hasDangerWords } from "./safety";
import { PLAN_SAID_AFTER, SAMPLE_CALL, SAMPLE_QUESTION, SAMPLE_REPLY } from "./sample-consult";
import type { CallView, Consult, DoctorView, PatientView, Question } from "./types";
import { sameWords } from "./words";

/** The consult is not at a point where this can happen. */
export class NotNow extends Error {}

const allow = (ok: boolean) => {
  if (!ok) throw new NotNow();
};

/** An answer stays on screen this long before the call goes on. */
const ANSWER_HOLD = 5000;

/** Changes whenever the consult moves on. */
function moment(c: Consult, now: number): string {
  return c.stage === "call" ? `line:${linesSaid(c, now)}` : c.stage;
}

/* ---------- What each side can do ---------- */

function startWhenBothAgree(c: Consult, now: number) {
  if (!c.doctorAgreed || c.patientAgreed !== true) return;
  c.stage = "call";
  c.startedAt = now;
}

export const patientCan = {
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
  ask(c: Consult, now: number, text: string) {
    allow(c.stage === "call" && !hasOpenQuestion(c));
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
  wrapUp(c: Consult, now: number) {
    allow(canWrapUp(c, now));
    c.stage = "explain";
  },
};

function skip(c: Consult, now: number) {
  allow(c.stage === "call" && !c.patientPaused && !hasOpenQuestion(c));
  skipToEnd(c, now);
}

function openQuestion(c: Consult, id: string): Question {
  const question = c.questions.find((q) => q.id === id && q.status === "open");
  if (!question) throw new NotNow();
  return question;
}

/** Mia can't explain a plan she hasn't heard, so all of it must have been said. */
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
    done: said.length === SAMPLE_CALL.length,
    paused: c.patientPaused,
  };
}

/** Everything Mia's side may know. Build it field by field, and never pass the consult through. */
export function patientView(c: Consult, now = Date.now()): PatientView {
  return {
    stage: c.stage,
    doctorAgreed: c.doctorAgreed,
    patientAgreed: c.patientAgreed,
    call: callView(c, now),
    openQuestion: c.questions.find((q) => q.status === "open")?.text ?? null,
    savedQuestion: justSettled(c, now, "saved")?.text ?? null,
    offerHelp: c.questions.some((q) => q.danger),
    nextInMs: nextCaptionIn(c, now),
  };
}

export function doctorView(c: Consult, now = Date.now()): DoctorView {
  const open = c.questions.find((q) => q.status === "open");
  return {
    stage: c.stage,
    doctorAgreed: c.doctorAgreed,
    patientAgreed: c.patientAgreed,
    call: callView(c, now),
    canWrapUp: canWrapUp(c, now),
    openQuestion: open
      ? {
          id: open.id,
          text: open.text,
          danger: open.danger,
          sampleAnswer: sameWords(open.text, SAMPLE_QUESTION) ? SAMPLE_REPLY : null,
        }
      : null,
    answered: c.questions
      .filter((q) => q.status === "answered")
      .map((q) => ({ text: q.text, answer: q.answer ?? "", danger: q.danger })),
    saved: c.questions.filter((q) => q.status === "saved").map((q) => ({ text: q.text, danger: q.danger })),
    nextInMs: nextCaptionIn(c, now),
  };
}
