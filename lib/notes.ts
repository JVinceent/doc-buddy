import type { Approved } from "./types";
import { firstSentence } from "./words";

/** One thing they agreed on: what to do, and when. */
export type Point = {
  say: string;
  when?: string;
  /** Kept behind a tap, because someone else may see her screen. */
  hidden?: { text: string; label: string };
  /** This one opens Help. */
  help?: boolean;
};

function sentences(text: string): string[] {
  const [first, rest] = firstSentence(text.trim());
  return rest ? [first, ...sentences(rest)] : first ? [first] : [];
}

/**
 * What Mika's notes list. Every word is one the doctor approved.
 * Short lines are only on the demo's made-up plan. Any other plan shows the doctor's own sentences, and nothing is shortened for her.
 */
export function agreed({ plan, story }: Pick<Approved, "plan" | "story">): Point[] {
  if (story?.agreed) return story.agreed;
  const [how, ...rest] = sentences(plan.medicine);
  return [
    ...(how ? [{ say: "Your medicine", hidden: { text: how, label: "Show details" } }] : []),
    ...rest.map((say) => ({ say })),
    ...(plan.help.trim() ? [{ say: "When to get help", when: plan.help, help: true }] : []),
  ];
}
