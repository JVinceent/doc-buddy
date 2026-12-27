export type Who = "doctor" | "mia";
export type Line = { who: Who; text: string };

/** `approved` is the only stage in which Mia can read the plan. */
export type Stage = "agree" | "call" | "explain" | "review" | "approved";

export type Question = {
  id: string;
  text: string;
  status: "open" | "answered" | "saved";
  answer: string | null;
  /** Her words matched a danger rule. Only the doctor's page shows this. */
  danger: boolean;
  /** Where the consult was when this was settled, so the answer shows until things move on. */
  moment: string | null;
};

export type Consult = {
  patientKey: string;
  doctorKey: string;
  createdAt: number;
  stage: Stage;
  doctorAgreed: boolean;
  /** null means Mia has not chosen yet. */
  patientAgreed: boolean | null;

  /** The captions are worked out from these times, so both sides stay together. */
  startedAt: number | null;
  pausedSince: number | null;
  resumeAt: number | null;
  pausedMs: number;
  skippedMs: number;
  patientPaused: boolean;

  questions: Question[];
};

export type CallView = {
  said: Line[];
  caption: Line | null;
  done: boolean;
  paused: boolean;
};

export type PatientView = {
  stage: Stage;
  doctorAgreed: boolean;
  patientAgreed: boolean | null;
  call: CallView | null;
  /** The question Dra. Cruz has in front of her now. */
  openQuestion: string | null;
  /** The last question she chose to answer another time, until the call moves on. */
  savedQuestion: string | null;
  /** Show the quiet "do you need help now?" button. */
  offerHelp: boolean;
  /** Milliseconds until the next caption, so both sides ask at the same moment. */
  nextInMs: number | null;
};

export type DoctorView = {
  stage: Stage;
  doctorAgreed: boolean;
  patientAgreed: boolean | null;
  call: CallView | null;
  canWrapUp: boolean;
  openQuestion: { id: string; text: string; danger: boolean; sampleAnswer: string | null } | null;
  answered: { text: string; answer: string; danger: boolean }[];
  saved: { text: string; danger: boolean }[];
  nextInMs: number | null;
};
