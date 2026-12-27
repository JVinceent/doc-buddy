import "server-only";
import { SAMPLE_CALL, SAMPLE_CHAT, SAMPLE_PLAN, SAMPLE_RESULTS } from "./sample-consult";
import { type Approved, type ChatReply, type Check, type Part, PARTS, type PlanText } from "./types";
import { plain, sameWords } from "./words";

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

const LABELS: Record<Part, string> = {
  medicine: "Gamot",
  help: "Kailan hihingi ng tulong",
  visit: "Susunod na balik",
};

/** Topics the plan may or may not mention, and the words that show it does. */
const MENTIONS = {
  coffee: /\b(mag)?(kape|coffee)\b/,
  stopping: /tigil|\bstop/,
  missed: /limut|\bmiss|laktaw|\bskip/,
  alcohol: /\balak\b|alcohol|\bbeer\b/,
};

const NOT_COVERED = "Wala ’yan sa plano mo, kaya hindi ako manghuhula. I-save ko ba ang tanong mo para kay Dra. Cruz?";
const NOT_READY =
  "Sa sample mode, ilang tanong lang ang kaya kong sagutin, kaya hindi ako manghuhula. Tingnan mo ang Plano, o i-save ko ang tanong mo para kay Dra. Cruz. Kung mabigat ang pakiramdam mo ngayon, pindutin ang Tulong.";

/**
 * Answers from the approved copy only, by quoting it word for word. Because it never
 * retells the plan, it can't disagree with something the doctor edited.
 */
export function answerFromPlan({ plan, asked, by }: Approved, text: string): ChatReply {
  const topic = SAMPLE_CHAT.find((ready) => sameWords(ready.text, text))?.topic;
  if (!topic) return { kind: "not-covered", says: NOT_READY };

  const quote = (part: Part, says: string): ChatReply => ({ kind: "plan", says, source: { label: LABELS[part], text: plan[part] } });
  if (topic === "medicine") return quote("medicine", `Ito ang sabi ni ${by} sa gamot mo:`);
  if (topic === "visit") return quote("visit", `Ito ang sabi ni ${by} sa balik mo:`);

  const mentions = (words: string) => MENTIONS[topic].test(plain(words));
  const answered = asked.findLast((item) => mentions(item.question) || mentions(item.answer));
  if (answered) {
    return {
      kind: "plan",
      says: `May sagot na si ${by} tungkol diyan:`,
      source: { label: `Tinanong mo: “${answered.question}”`, text: answered.answer },
    };
  }
  const part = PARTS.find((name) => mentions(plan[name]));
  if (!part) return { kind: "not-covered", says: NOT_COVERED };
  // Said out loud only while the approved text still says it.
  const talkFirst = topic === "stopping" && plain(plan[part]).includes("huwag ititigil nang hindi kausap");
  return quote(part, talkFirst ? `Kausapin mo muna si ${by} bago ka tumigil. Ito ang nasa plano mo:` : "Ito ang nasa plano mo tungkol diyan:");
}
