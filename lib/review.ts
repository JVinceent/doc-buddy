import type { Result } from "./types";

const COUNT = ["No", "One", "Two", "Three"];

/** The doctor's heading, always true for the answers in front of her. It never says who is at fault. */
export function reviewTitle(results: Result[]): string {
  if (results.includes("checking")) return "Doc Buddy is checking Mia’s answers.";
  const repeat = results.filter((r) => r === "repeat").length;
  const unchecked = results.filter((r) => r === "unchecked").length;
  if (repeat === 1) return "One thing is worth repeating.";
  if (repeat > 1) return `${COUNT[repeat]} things are worth repeating.`;
  if (unchecked === 1) return "One answer is not checked yet.";
  if (unchecked > 1) return `${COUNT[unchecked]} answers are not checked yet.`;
  return "Everything is clear.";
}
