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

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const noDot = (text: string) => text.replace(/\.$/, "");

/** "1 tablet every day, after breakfast". Only a plain "how often" may follow, never a condition. */
const DOSE = /^(?:(?:you )?(?:(?:should|will|must|need to) )?take )?((?:\d+|one|two|three|half a) (?:tablets?|capsules?|pills?)),? ((?:every|each|once|twice|daily|a day|after|before|with|at|in the)\b.+)$/i;
/** "Sertraline 50 mg, " in front of the dose. */
const NAME = /^(?:(?:you )?(?:(?:should|will|must|need to) )?take )?((?!(?:stop|do|dont|reduce|increase|lower|skip|avoid|never|not|no)\b)[\p{L}-]+(?: [\p{L}-]+)? \d+(?:\.\d+)? ?(?:mg|mcg|g|ml)),? (.+)$/iu;
/** "1 tablet of sertraline 50 mg every day": the name goes in front, so the rules above can read it. */
const NAME_INSIDE = /^(?:(?:you )?(?:(?:should|will|must|need to) )?take )?((?:\d+|one|two|three|half a) (?:tablets?|capsules?|pills?)) of ([\p{L}-]+(?: [\p{L}-]+)? \d+(?:\.\d+)? ?(?:mg|mcg|g|ml)),? (.+)$/iu;
/** Only where the first half is still true on its own, so a quick look can't mislead her. "Stop taking it if you get a rash" stays whole. */
const HALVES = [/^(.+?),? (even (?:when|if) .+)$/i, /^((?:do not|don[’']t|never) .+?),? (without (?:talking|speaking|checking)\b.+)$/i];
const GET_HELP = /^(get help(?: right away| now)?),? ((?:if|when) .+)$/i;

function medicine(sentence: string): Point {
  const text = noDot(sentence).replace(NAME_INSIDE, "$2, $1 $3");
  const name = NAME.exec(text);
  const dose = DOSE.exec(name ? name[2] : text);
  // Nothing here is sure to be free of the medicine's name, so all of it waits for a tap.
  if (!dose) return { say: "Your medicine", hidden: { text: sentence, label: "Show details" } };
  return { say: `Take ${dose[1].toLowerCase()}`, when: capital(dose[2]), ...(name && { hidden: { text: capital(name[1]), label: "Show medicine name" } }) };
}

function halves(sentence: string): Point {
  for (const rule of HALVES) {
    const found = rule.exec(noDot(sentence));
    if (found) return { say: found[1], when: capital(found[2]) };
  }
  return { say: sentence };
}

/**
 * What Mika's notes list. A sentence the doctor approved may be split in two, but her words and their order stay.
 * Only the demo's made-up plan has lines of its own.
 */
export function agreed({ plan, story }: Pick<Approved, "plan" | "story">): Point[] {
  if (story?.agreed) return story.agreed;
  const [how, ...rest] = sentences(plan.medicine);
  const help = GET_HELP.exec(noDot(plan.help.trim()));
  return [
    ...(how ? [medicine(how)] : []),
    ...rest.map(halves),
    ...(plan.help.trim() ? [{ say: help ? help[1] : "When to get help", when: help ? capital(help[2]) : plan.help, help: true }] : []),
  ];
}
