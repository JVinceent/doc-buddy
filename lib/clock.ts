import { SAMPLE_CALL } from "./sample-consult";
import type { CallNote, Consult } from "./types";

const STARTS = SAMPLE_CALL.map((_, i) => SAMPLE_CALL.slice(0, i).reduce((sum, line) => sum + line.ms, 0));
const TOTAL = SAMPLE_CALL.reduce((sum, line) => sum + line.ms, 0);
const NOTES = SAMPLE_CALL.flatMap(({ notes = [] }, i) => notes.map(({ after, say, when, again }) => ({ at: STARTS[i] + after, note: { say, when }, again })));
/** Every time something new shows: a caption or a note. */
const MOMENTS = [...STARTS, ...NOTES.map(({ at }) => at)].sort((a, b) => a - b);

export const hasOpenQuestion = (c: Consult) => c.questions.some((q) => q.status === "open");

/** How far into the call we are, leaving out the pauses. */
function elapsed(c: Consult, now: number): number {
  if (c.startedAt === null) return -1;
  const pause = c.pausedSince === null ? 0 : Math.min(now, c.resumeAt ?? now) - c.pausedSince;
  return now - c.startedAt - c.pausedMs - pause + c.skippedMs;
}

export function linesSaid(c: Consult, now: number): number {
  const at = elapsed(c, now);
  return STARTS.filter((start) => start <= at).length;
}

/** What Doc Buddy has written down so far. */
export function notesTaken(c: Consult, now: number): CallNote[] {
  const at = elapsed(c, now);
  return NOTES.filter((one) => one.at <= at).map(({ note }) => note);
}

/** What the doctor could say when Mika isn't sure about a note. */
export const sayAgain = (note: number): string | null => NOTES[note]?.again ?? null;

/** Milliseconds until the next caption or note, or null when nothing is on its way. */
export function nextChangeIn(c: Consult, now: number): number | null {
  if (c.stage !== "call" || (c.pausedSince !== null && c.resumeAt === null)) return null;
  const at = elapsed(c, now);
  const next = MOMENTS.find((one) => one > at);
  if (next === undefined) return null;
  const hold = c.resumeAt === null ? 0 : Math.max(0, c.resumeAt - now);
  return hold + next - at;
}

/** Stops or restarts the captions after a change. `hold` keeps an answer on screen first. */
export function syncClock(c: Consult, now: number, hold = 0): void {
  if (c.pausedSince !== null && c.resumeAt !== null && now >= c.resumeAt) {
    c.pausedMs += c.resumeAt - c.pausedSince;
    c.pausedSince = null;
    c.resumeAt = null;
  }
  if (c.patientPaused || hasOpenQuestion(c)) {
    c.pausedSince ??= now;
    c.resumeAt = null;
  } else if (c.pausedSince !== null && c.resumeAt === null) {
    c.resumeAt = now + hold;
  }
}

export function skipToEnd(c: Consult, now: number): void {
  if (c.resumeAt !== null) c.resumeAt = Math.min(c.resumeAt, now);
  syncClock(c, now);
  c.skippedMs += Math.max(0, TOTAL - elapsed(c, now));
}
