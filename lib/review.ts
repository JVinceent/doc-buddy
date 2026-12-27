import type { ReviewPart } from "./types";

const COUNT = ["No", "One", "Two", "Three"];

/** The doctor's heading, always true for the answers in front of her. It never says who is at fault. */
export function reviewTitle(review: ReviewPart[]): string {
  const checks = review.map((item) => item.check);
  if (checks.some((check) => check.result === "checking")) return "Doc Buddy is checking Mika’s answers.";
  const repeats = checks.filter((check) => check.result === "repeat");
  const unchecked = checks.filter((check) => check.result === "unchecked").length;
  if (repeats.length === 1) return repeats[0].title ?? "One thing is worth repeating.";
  if (repeats.length > 1) return `${COUNT[repeats.length]} things are worth repeating.`;
  if (unchecked === 1) return "One answer is not checked yet.";
  if (unchecked > 1) return `${COUNT[unchecked]} answers are not checked yet.`;
  return "Mika understands the whole plan.";
}
