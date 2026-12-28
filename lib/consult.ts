import "server-only";
import { NOT_CHECKED, onlyYes, sampleCheck, sampleDraft, sampleMode } from "./ai";
import { hasDangerWords } from "./safety";
import { ASK_AGAIN, SAMPLE_AGAIN, SAMPLE_ANSWERS, SAMPLE_CALL, SAMPLE_PLAN, SAMPLE_QUESTION, SAMPLE_REPLY, earlierPlan } from "./sample-consult";
import {
  type Approved,
  type CallView,
  type Check,
  type Consult,
  type DoctorView,
  type Line,
  type LinkView,
  type Part,
  PARTS,
  type PatientView,
  type PlanText,
  type Question,
} from "./types";
import { manilaDay } from "./day";
import { visitWhen } from "./visit";
import { SAMPLE_NAME, named, sameWords } from "./words";

/** The consult is not at a point where this can happen. */
export class NotNow extends Error {}

const allow = (ok: boolean) => {
  if (!ok) throw new NotNow();
};

/** While a consult goes on, each side asks for news this often. */
const LIVE_EVERY = 1000;

const MAX_QUESTIONS = 100;

export const nameOf = (c: Consult) => c.name ?? SAMPLE_NAME;

/** AI calls for one demo, or for one day of an account: at most 40, and at most 24 of them in Chat, so talking is not cut short. */
const MAX_CALLS = 40;
const MAX_CHAT_CALLS = 24;
/** Before approval, speech stops here, so there is always enough left to check Mika's answers. */
const SPEECH_STOPS_AT = 18;

export type CallKind = "text" | "chat" | "speech";

/** Counts one AI call. False means the consult has used its share. */
export function takeCall(c: Consult, kind: CallKind): boolean {
  const today = manilaDay(Date.now());
  if (c.owner && c.calls.day !== today) c.calls = { all: 0, chat: 0, day: today };
  if (c.calls.all >= (kind === "speech" && c.stage !== "approved" ? SPEECH_STOPS_AT : MAX_CALLS)) return false;
  if (kind === "chat" && c.calls.chat >= MAX_CHAT_CALLS) return false;
  c.calls.all += 1;
  if (kind === "chat") c.calls.chat += 1;
  return true;
}

/** Where the call is now, counted from 0. */
const stepOf = (c: Consult) => c.step ?? 0;
const callDone = (c: Consult) => stepOf(c) >= SAMPLE_CALL.length - 1;
const hasOpenQuestion = (c: Consult) => c.questions.some((q) => q.status === "open");

/** For the AI, so it always says Mika and never the name of a person who signed up. What has been said, with the doctor's answers to Mika's questions at the end. */
export function callSoFar(c: Consult): Line[] {
  const lines = SAMPLE_CALL.slice(0, stepOf(c) + 1).flatMap(({ doctor, mia }): Line[] => [{ who: "doctor", text: doctor }, ...(mia ? [{ who: "mia" as const, text: mia }] : [])]);
  const answers = c.questions.flatMap((q): Line[] =>
    q.status === "answered" && q.answer ? [{ who: "mia", text: q.text }, { who: "doctor", text: q.answer }] : [],
  );
  return [...lines, ...answers];
}

/** Mika can speak wherever she can write. */
export const canSpeak = (c: Consult) => c.stage === "call" || c.stage === "explain" || approvedPlan(c) !== null;

/** Changes whenever the consult moves on. */
function moment(c: Consult): string {
  if (c.stage === "call") return `line:${stepOf(c)}`;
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

/** Mika's answer to the part Doc Buddy is on, once she has given it. */
const lastTry = (c: Consult) => (c.stage === "explain" ? c.answers.findLast((a) => a.part === c.asking[0] && a.round === c.round) : undefined);

/** The doctor's own explanation this try is about. null on a first try, and when the doctor only asked again. */
export const explained = (c: Consult) => (c.round > 1 && c.repeated !== ASK_AGAIN[c.asking[0]] ? c.repeated : null);

/** On to the next part, or to the plan after the last one. */
function nextPart(c: Consult) {
  c.asking.shift();
  c.round = 1;
  c.repeated = null;
  if (!c.asking.length) c.stage = "review";
}

/** A clear answer needs nothing from the doctor, so Doc Buddy goes on by herself. */
export function goOnIfClear(c: Consult): void {
  if (lastTry(c)?.check.result === "clear") nextPart(c);
}

/* ---------- What each side can do ---------- */

/** How every consult begins: nobody has agreed, nothing is written and nothing is approved. */
export const freshConsult = () =>
  ({
    stage: "agree",
    doctorAgreed: false,
    patientAgreed: null,
    step: 0,
    patientPaused: false,
    draft: null,
    round: 0,
    asking: [],
    answers: [],
    repeated: null,
    approved: null,
    aiSince: null,
  }) satisfies Partial<Consult>;

function startWhenBothAgree(c: Consult) {
  if (c.doctorAgreed && c.patientAgreed === true) c.stage = "call";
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
  /** Back to the made-up plan with a new consult. What she noted down herself stays. */
  startOver(c: Consult, plan: Approved) {
    c.questions = c.questions.filter((q) => q.fromChat);
    Object.assign(c, freshConsult(), { earlier: plan });
  },
  agree(c: Consult) {
    allow(c.stage === "agree" && c.patientAgreed === null);
    c.patientAgreed = true;
    startWhenBothAgree(c);
  },
  /** Saying no is final. Nothing after this can start the call. */
  decline(c: Consult) {
    allow(c.stage === "agree" && c.patientAgreed === null);
    c.patientAgreed = false;
  },
  pause(c: Consult) {
    allow(c.stage === "call");
    c.patientPaused = true;
  },
  resume(c: Consult) {
    allow(c.stage === "call");
    c.patientPaused = false;
  },
  ask(c: Consult, text: string) {
    allow((c.stage === "call" || c.stage === "explain") && !hasOpenQuestion(c));
    c.questions.push({
      id: String(c.questions.length + 1),
      text,
      status: "open",
      answer: null,
      danger: hasDangerWords(text),
      moment: null,
    });
  },
  /** `id` is the question she was looking at, so sending twice can't answer the next one. */
  answer(c: Consult, id: string, text: string) {
    allow(c.stage === "explain" && !hasOpenQuestion(c) && id === askingId(c) && !lastTry(c));
    const part = c.asking[0];
    const said = explained(c);
    // The sample's own words get their saved result, so the demo always reads the same. A second try only fits it after the sample's line.
    const saved = said === null || said === SAMPLE_AGAIN ? sampleCheck(part, said === null ? 1 : c.round, text) : NOT_CHECKED;
    const check: Check = onlyYes(text)
      ? { result: "repeat", title: `${nameOf(c)} only said “${text.replace(/[.!]+$/, "")}.”`, suggestion: ASK_AGAIN[part], sample: false }
      : saved.sample || sampleMode()
        ? saved
        : { result: "checking", title: null, suggestion: null, sample: false };
    if (check.title) check.title = named(check.title, nameOf(c));
    c.answers.push({ part, round: c.round, text, danger: hasDangerWords(text), check });
    if (check.result === "checking") c.aiSince = Date.now();
    goOnIfClear(c);
  },
  /** Keeps a question from Chat, for Mika to share later. Asking twice saves it once. */
  save(c: Consult, text: string) {
    allow(approvedPlan(c) !== null && c.questions.length < MAX_QUESTIONS);
    if (c.questions.some((q) => q.status === "saved" && sameWords(q.text, text))) return;
    c.questions.push({ id: String(c.questions.length + 1), text, status: "saved", answer: null, danger: false, fromChat: true, moment: null });
  },
};

export const doctorCan = {
  agree(c: Consult) {
    allow(c.stage === "agree" && !c.doctorAgreed && c.patientAgreed !== false);
    c.doctorAgreed = true;
    startWhenBothAgree(c);
  },
  /** The next exchange. `step` is the one on her page, so a double tap can't skip a line. */
  next(c: Consult, step: number) {
    allow(c.stage === "call" && !c.patientPaused && !hasOpenQuestion(c) && step === stepOf(c) && !callDone(c));
    c.step = step + 1;
  },
  reply(c: Consult, id: string, text: string) {
    const question = openQuestion(c, id);
    question.status = "answered";
    question.answer = text;
    question.moment = moment(c);
  },
  later(c: Consult, id: string) {
    const question = openQuestion(c, id);
    question.status = "saved";
    question.moment = moment(c);
  },
  /** Ends the call and starts the three questions. Only the doctor knows when the plan is complete. */
  wrapUp(c: Consult, now: number) {
    allow(c.stage === "call" && !c.patientPaused && !hasOpenQuestion(c) && callDone(c));
    c.stage = "explain";
    c.draft = sampleMode() ? sampleDraft() : null;
    c.aiSince = now;
    c.round = 1;
    c.asking = [...PARTS];
  },
  /** The doctor explains the part again, and Doc Buddy asks Mika about it once more. */
  repeat(c: Consult, part: string, text: string) {
    allow(waitsForDoctor(c, part));
    c.round += 1;
    c.repeated = text;
  },
  /** The doctor has settled this part with Mika herself. */
  moveOn(c: Consult, part: string) {
    allow(waitsForDoctor(c, part));
    nextPart(c);
  },
  /** An empty recap leaves it out. */
  edit(c: Consult, text: PlanText, talked?: string) {
    allow(c.stage === "review" && c.draft !== null);
    c.draft!.text = text;
    if (talked !== undefined) c.draft!.talked = talked;
  },
  /** Saves a fixed copy. No action changes it afterwards, and it can only happen once. */
  approve(c: Consult, now: number) {
    allow(c.stage === "review" && c.draft !== null && c.approved === null);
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
  for (const a of c.answers) if (a.check.result === "checking") a.check = NOT_CHECKED;
}

function waitsForDoctor(c: Consult, part: string): boolean {
  const last = lastTry(c);
  return last?.part === part && last.check.result !== "checking" && !hasOpenQuestion(c);
}

function openQuestion(c: Consult, id: string): Question {
  const question = c.questions.find((q) => q.id === id && q.status === "open");
  if (!question) throw new NotNow();
  return question;
}

/* ---------- A doctor on another device ---------- */

const CODE_LASTS = 10 * 60 * 1000;

export const linkCan = {
  /** A new code takes the place of the old one. The consult waits for both to agree, like any other. */
  make(c: Consult, code: string, now: number) {
    patientCan.start(c);
    c.link = { code, until: now + CODE_LASTS };
    // Only the first one stays: the session that made this consult. A doctor who joined before needs the new code.
    if (c.open) c.open.doctor.length = 1;
  },
  /** Works once. After this the doctor's side opens for that session too. */
  use(c: Consult, code: string, session: string, now: number) {
    allow(c.link?.code === code && now < c.link.until);
    c.link!.code = null;
    if (c.open && !c.open.doctor.includes(session)) c.open.doctor.push(session);
  },
};

export function linkView(c: Consult, now = Date.now()): LinkView {
  return { code: c.link && now < c.link.until ? c.link.code : null, joined: c.link?.code === null, nextInMs: null };
}

/* ---------- What each side can see ---------- */

/** The question that was settled a moment ago, until the consult moves on. */
function justSettled(c: Consult, status: Question["status"]): Question | null {
  const last = c.questions.at(-1);
  return last?.status === status && last.moment === moment(c) ? last : null;
}

function callView(c: Consult): CallView | null {
  if (c.stage !== "call") return null;
  const step = stepOf(c);
  const { doctor, mia = null } = SAMPLE_CALL[step];
  return { step, doctor: named(doctor, nameOf(c)), mia, notes: SAMPLE_CALL.slice(0, step + 1).flatMap(({ notes = [] }) => notes), done: callDone(c) };
}

function askingView(c: Consult): PatientView["asking"] {
  if (c.stage !== "explain" || lastTry(c)) return null;
  const part = c.asking[0];
  const first = c.asking.length === PARTS.length;
  const opening =
    c.round > 1
      ? "Let’s go over this one together."
      : first
        ? "It’s okay if you’re not sure. Tell me in your own words."
        : c.asking.length === 1
          ? `Thanks, ${nameOf(c)}. This is the last one.`
          : "Thanks, I wrote it down.";
  return { id: askingId(c), opening, words: ASKS[part], first: first && c.round === 1, sample: SAMPLE_ANSWERS[part][explained(c) ? "again" : "first"] };
}

/** The approved copy, or null while Mika still has to wait. This is the only way to it. During a new consult it is her earlier plan. */
export function approvedPlan(c: Consult): Approved | null {
  const plan = c.stage === "approved" ? c.approved : (c.earlier ?? null);
  // A demo started before the notes had a recap gets the sample as it is now, with the same dates.
  return plan?.story && !plan.talked ? earlierPlan(plan.at + 5 * 86_400_000) : plan;
}

const liveEvery = (c: Consult) => (c.stage === "agree" || c.stage === "approved" ? null : LIVE_EVERY);

/** Everything Mika's side may know. The doctor's notes are left out: nothing from this consult reaches Mika until it is approved. Build it field by field, and never pass the consult through. */
export function patientView(c: Consult): PatientView {
  return {
    stage: c.stage,
    sampleMode: sampleMode(),
    doctorAgreed: c.doctorAgreed,
    patientAgreed: c.patientAgreed,
    paused: c.patientPaused,
    asking: askingView(c),
    doctorSays: [c.repeated, justSettled(c, "answered")?.answer].filter((line) => !!line) as string[],
    sampleQuestion: SAMPLE_QUESTION,
    openQuestion: c.questions.find((q) => q.status === "open")?.text ?? null,
    savedQuestion: justSettled(c, "saved")?.text ?? null,
    hasPlan: approvedPlan(c) !== null,
    nextInMs: liveEvery(c),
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
    name: nameOf(c),
    sampleMode: sampleMode(),
    doctorAgreed: c.doctorAgreed,
    patientAgreed: c.patientAgreed,
    call: callView(c),
    paused: c.patientPaused,
    openQuestion: open
      ? {
          id: open.id,
          text: open.text,
          danger: open.danger,
          sampleAnswer: sameWords(open.text, SAMPLE_QUESTION) ? SAMPLE_REPLY : null,
        }
      : null,
    questions: c.questions
      .filter((q) => q.status === "answered")
      .map((q) => ({ text: q.text, answer: q.answer ?? "", danger: q.danger })),
    saved: c.questions.filter((q) => q.status === "saved" && !q.fromChat).map((q) => ({ text: q.text, danger: q.danger })),
    review: PARTS.flatMap((part) => {
      const last = c.answers.findLast((a) => a.part === part);
      if (!last) return [];
      // Her second answer is compared with the same words as her first.
      const said = c.answers.findLast((a) => a.part === part && a.check.said)?.check.said;
      // Her words in the call stand in while the plan is still being written.
      return [{ part, said: said ?? (c.draft ? c.draft.said[part] : SAMPLE_CALL[SAMPLE_PLAN[part].line - 1].doctor), answer: last.text, before: c.answers.findLast((a) => a.part === part && a.round < last.round)?.text ?? null, danger: last.danger, check: last.check }];
    }),
    asking: c.stage === "explain" ? c.asking[0] : null,
    answered: lastTry(c) !== undefined,
    visitWhen: visitKnown(c, now),
    draft: c.draft,
    approved: approvedPlan(c),
    shared: c.shared,
    nextInMs: liveEvery(c),
  };
}
