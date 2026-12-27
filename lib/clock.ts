import { SAMPLE_CALL } from "./sample-consult";
import type { Consult } from "./types";

const STARTS = SAMPLE_CALL.map((_, i) => SAMPLE_CALL.slice(0, i).reduce((sum, line) => sum + line.ms, 0));
const TOTAL = SAMPLE_CALL.reduce((sum, line) => sum + line.ms, 0);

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

/** Milliseconds until the next caption, or null when nothing is on its way. */
export function nextCaptionIn(c: Consult, now: number): number | null {
  if (c.stage !== "call" || (c.pausedSince !== null && c.resumeAt === null)) return null;
  const next = STARTS[linesSaid(c, now)];
  if (next === undefined) return null;
  const hold = c.resumeAt === null ? 0 : Math.max(0, c.resumeAt - now);
  return hold + next - elapsed(c, now);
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
