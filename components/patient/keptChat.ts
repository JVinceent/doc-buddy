import type { Feeling } from "../mascot/Mascot";

export type Reply = {
  says: string;
  feeling: Feeling;
  source?: { label: string; text: string };
  /** A saved sample stood in, because the AI could not answer. */
  sample?: boolean;
  /** Saved, so the next step is to share it. */
  saved?: boolean;
  /** What she shared, when Doc Buddy only listened. */
  heard?: string;
  /** The question she can save for the doctor. */
  canSave?: string;
};

/** What Mika said, and what Doc Buddy answered. No reply yet means Doc Buddy is still looking. */
export type Turn = { you: string; reply?: Reply };

/**
 * The chat stays while she visits other tabs, and only in this page's memory.
 * It is never saved, so opening the app again starts clean and nobody can scroll back to her medicine.
 */
let kept: { patientKey: string; turns: Turn[] } | null = null;

export const chatFor = (patientKey: string) => (kept?.patientKey === patientKey ? kept.turns : null);
export const keepChat = (patientKey: string, turns: Turn[]) => {
  kept = { patientKey, turns };
};
export const forgetChat = () => {
  kept = null;
};
