import type { Point } from "./notes";
import type { Danger } from "./safety";

export type Who = "doctor" | "mia";
export type Line = { who: Who; text: string };

/** `approved` is the only stage in which Mika can read the plan. */
export type Stage = "agree" | "call" | "explain" | "review" | "approved";

export const PARTS = ["medicine", "help", "visit"] as const;
export type Part = (typeof PARTS)[number];

/** What each part of the plan says. */
export type PlanText = Record<Part, string>;

export type Question = {
  id: string;
  text: string;
  status: "open" | "answered" | "saved";
  answer: string | null;
  /** Her words matched a danger rule. Only the doctor's page shows this. */
  danger: boolean;
  /** Saved by Mika in Chat. The doctor sees it only once Mika shares it. */
  fromChat?: boolean;
  /** Where the consult was when this was settled, so the answer shows until things move on. */
  moment: string | null;
};

/** Never shown to Mika. "unchecked" means the doctor compares the words herself. */
export type Result = "clear" | "repeat" | "unchecked" | "checking";
export type Check = {
  result: Result;
  /** What Mika has in mind instead, as a short heading for the doctor. */
  title: string | null;
  /** The doctor's exact words that her answer is compared with. */
  said?: string | null;
  /** A line the doctor could say. */
  suggestion: string | null;
  /** This is a saved sample result, not a real check. */
  sample: boolean;
};

export type Answer = {
  part: Part;
  round: number;
  text: string;
  danger: boolean;
  check: Check;
};

/** `said` is the doctor's exact words, or "" when they could not be found in the call. */
export type Draft = {
  text: PlanText;
  said: PlanText;
  /** One or two gentle lines on what they talked about. The doctor can change it or leave it out. */
  talked?: string;
  sample: boolean;
};

/** The fixed copy that approval saves. Notes and Chat read this and nothing else. */
export type Approved = {
  plan: PlanText;
  asked: { question: string; answer: string }[];
  by: string;
  at: number;
  /** What they talked about, as the doctor approved it. Missing when she left it out. */
  talked?: string;
  /** Only on the demo's made-up earlier plan: the medicine in fewer words for Today, and the short lines in Notes. */
  story?: { medicine: string; agreed?: Point[] };
};

/** Mika's own notes for one day. Nothing here is a score. */
export type Dose = { value: "taken" | "later"; at: number };
export type Day = {
  /** In the Philippines, as "2026-12-27". */
  day: string;
  dose: Dose | null;
  /** 1 is heavy, 5 is light. */
  mood: number | null;
  /** Hours slept: 1 is 4 or less, 2 is 5 or 6, 3 is 7 or more. */
  sleep?: number | null;
};

/** What Today shows. These never leave the page. */
export type Reminders = {
  dose: boolean;
  mood: boolean;
  /** Keep the medicine's details off Today, in case someone else sees the screen. */
  hide: boolean;
};

export type Pain = {
  at: number;
  area: "head" | "chest" | "arm" | "belly" | "back" | "leg" | "whole";
  /** 0 to 10. null when Help now opened before she was asked. */
  level: number | null;
  since: "now" | "today" | "yesterday" | "days" | null;
  /** A danger sign she picked. */
  sign?: "breath" | "faint" | "numb" | null;
  /** Help now opened for this one. */
  urgent?: boolean;
};

/** What Mika chose to show the doctor, copied when she tapped "share". null means she left it out. */
export type Shared = {
  at: number;
  doses: { day: string; taken: boolean }[] | null;
  moods: { day: string; level: number }[] | null;
  pains: Pain[] | null;
  questions: string[] | null;
  /** Goes with the moods. */
  sleeps?: { day: string; hours: number }[] | null;
  /** The demo's made-up two weeks, before Mika shares notes of her own. */
  story?: boolean;
};
/** `moods` covers her sleep too. */
export type ShareChoice = Record<"doses" | "moods" | "pains" | "questions", boolean>;

export type NextVisit = {
  /** "Jan 5" */
  day: string;
  /** Days from today. Below 0 when it has passed. */
  left: number;
  /** How much of the wait is over, from 0 to 1. */
  done: number;
  /** The plan only says two weeks, so the date is a guess. */
  about: boolean;
};

export type TodayView = {
  hello: string;
  /** null while she keeps it hidden. */
  medicine: string | null;
  dose: Dose | null;
  mood: number | null;
  sleep: number | null;
  /** null when the plan names no date. */
  visit: NextVisit | null;
  remind: Reminders;
};

export type Consult = {
  patientKey: string;
  doctorKey: string;
  createdAt: number;
  /** Goes up with every save, so one side can't overwrite the other. */
  version: number;

  /** What Doc Buddy calls the patient. Missing for Mika. */
  name?: string;
  /** The account this belongs to. It is kept until that account is deleted. */
  owner?: string;
  /** Who may open each side, by session. Missing on a demo that started without a log in: its keys are enough. */
  open?: { patient: string[]; doctor: string[] };
  /** For joining from another device. `code` is null once it has been used. */
  link?: { code: string | null; until: number };

  stage: Stage;
  doctorAgreed: boolean;
  /** null means Mika has not chosen yet. */
  patientAgreed: boolean | null;

  /** How far into the call they are. Only the doctor moves it. Older consults have none. */
  step?: number;
  patientPaused: boolean;

  questions: Question[];

  /** The plan as the doctor is still working on it. null while it is being written. */
  draft: Draft | null;
  /** Her try at the part Doc Buddy is asking about now. Each time the doctor explains it again, a new one starts. */
  round: number;
  /** The parts still to go over. The first one is asked about, or waits for the doctor, now. */
  asking: Part[];
  answers: Answer[];
  /** What the doctor said to start this try. */
  repeated: string | null;
  approved: Approved | null;
  /** The plan Mika already had when this consult began. She keeps it while the new one waits for the doctor. */
  earlier?: Approved | null;

  /** What Mika notes down after the call. */
  days: Day[];
  pains: Pain[];
  shared: Shared | null;
  /** What she last chose to share or keep to herself. */
  sharing?: { at: number; pick: ShareChoice };
  reminders?: Reminders;

  /** When the AI work the doctor is waiting for began. */
  aiSince: number | null;
  /** AI calls used so far. The server stops at a limit. */
  calls: { all: number; chat: number; day?: string };
};

/** One thing for Mika to do, in a few words, written down as the doctor says it. */
export type CallNote = { say: string; when: string };

/** Only the doctor sees this. */
export type CallView = {
  step: number;
  /** What was said last. */
  doctor: string;
  mia: string | null;
  /** What Doc Buddy has written down so far. */
  notes: CallNote[];
  /** The whole plan has been said. */
  done: boolean;
};

export type PatientView = {
  stage: Stage;
  sampleMode: boolean;
  doctorAgreed: boolean;
  patientAgreed: boolean | null;
  paused: boolean;
  /** What Doc Buddy is asking her to explain now. null while the doctor goes over her answer. */
  asking: { id: string; opening: string; words: string; first: boolean; sample: string } | null;
  /** What Dra. Cruz has just told her through Doc Buddy: the part she explained again, or an answer. */
  doctorSays: string[];
  sampleQuestion: string;
  /** The question Dra. Cruz has in front of her now. */
  openQuestion: string | null;
  /** The last question she chose to answer another time, until the consult moves on. */
  savedQuestion: string | null;
  /** She has an approved plan already, so she can leave the consult and go back to her pages. */
  hasPlan: boolean;
  /** Milliseconds until the next caption, so both sides ask at the same moment. */
  nextInMs: number | null;
};

export type ReviewPart = {
  part: Part;
  /** The doctor's exact words from the call, or "" when they could not be found. */
  said: string;
  answer: string;
  /** Her words before the doctor explained it again. */
  before: string | null;
  danger: boolean;
  check: Check;
};

/** The code for a doctor on another device. */
export type LinkView = {
  /** null when it has run out or was used. */
  code: string | null;
  joined: boolean;
  nextInMs: null;
};

export type DoctorView = {
  stage: Stage;
  /** The patient's name. */
  name: string;
  sampleMode: boolean;
  doctorAgreed: boolean;
  patientAgreed: boolean | null;
  call: CallView | null;
  paused: boolean;
  openQuestion: { id: string; text: string; danger: boolean; sampleAnswer: string | null } | null;
  questions: { text: string; answer: string; danger: boolean }[];
  saved: { text: string; danger: boolean }[];
  /** Mika's latest answer to each part, once she has given one. */
  review: ReviewPart[];
  /** The part Doc Buddy is on now. */
  asking: Part | null;
  /** Mika has answered it, so it is being checked or waits for the doctor. */
  answered: boolean;
  /** The next visit, such as "Jan 5 at 4:00 PM". */
  visitWhen: string | null;
  draft: Draft | null;
  approved: Approved | null;
  /** Only what Mika agreed to share. */
  shared: Shared | null;
  nextInMs: number | null;
};

/** Something Mika shared in Chat, and how Doc Buddy listened. */
export type Heard = { you: string; says: string };

/** What Doc Buddy answers in Chat. An answer always carries the approved text it came from. */
export type ChatReply =
  | { kind: "help"; about: Danger }
  | { kind: "plan"; says: string; source: { label: string; text: string }; sample: boolean }
  | { kind: "not-covered"; says: string }
  /** Nothing was asked, so there is nothing to look up or save. */
  | { kind: "here"; says: string }
  /** She shared a feeling, and Doc Buddy listens. The first time, it also offers to save it for the doctor. */
  | { kind: "heard"; says: string; offer: boolean }
  | { kind: "saved"; says: string };
