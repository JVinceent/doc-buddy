import "server-only";
import { SAMPLE_CALL, SAMPLE_PLAN, SAMPLE_RESULTS } from "./sample-consult";
import { type Check, type Part, PARTS, type PlanText } from "./types";
import { sameWords } from "./words";

/**
 * Everything Doc Buddy works out from what people said. It runs on the server only.
 * For now it always uses the sample, so it needs no key and calls nothing.
 */
export const SAMPLE_MODE = true;

const eachPart = (pick: (part: Part) => string) =>
  Object.fromEntries(PARTS.map((part) => [part, pick(part)])) as PlanText;

/** The plan, and the doctor's exact words that each part came from. */
export function draftPlan(): { text: PlanText; said: PlanText } {
  return {
    text: eachPart((part) => SAMPLE_PLAN[part].text),
    said: eachPart((part) => SAMPLE_CALL[SAMPLE_PLAN[part].line - 1].text),
  };
}

/** A saved result only for the sample's own words. Anything else is left for the doctor. */
export function checkAnswer(part: Part, round: number, text: string): Check {
  const saved = SAMPLE_RESULTS.find(
    (item) => item.part === part && (round > 1 || !item.onlyAgain) && sameWords(item.text, text),
  );
  return saved ? { ...saved.check, sample: true } : { result: "unchecked", note: null, suggestion: null, sample: false };
}
