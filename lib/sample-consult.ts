import { addDays, manilaDay } from "./day";
import type { Approved, CallNote, Part, Shared } from "./types";

/**
 * A made-up consult. Mika and Dra. Cruz are not real people. The doctor moves it along, one exchange at a time.
 * Needs a real doctor's check: the medicine, coffee and warning lines, and the two questions about hurting herself.
 * Those two follow the 2018 Philippine Pediatric Society manual: never abrupt, and the second one is asked even after a "No".
 * `notes` is what Doc Buddy writes on the doctor's page. Each says the same as the line. Change both together.
 */
export const SAMPLE_CALL: { doctor: string; mia?: string; notes?: CallNote[] }[] = [
  { doctor: "Hi Mika, how have you been these past few weeks?", mia: "I’m always tired, Doc. It’s been about a month." },
  {
    doctor: "A month is a long time to feel that tired. When someone feels this way, I always ask: have you ever thought of hurting yourself, or wished you were dead?",
    mia: "No, Doc.",
  },
  { doctor: "Thank you for telling me. Have you ever hurt yourself on purpose?", mia: "No po, Doc." },
  {
    doctor: "Okay, this is our plan. Sertraline 50 mg, one tablet every day, after breakfast. Keep taking it even when you feel okay. Don’t stop taking it without talking to me first.",
    notes: [
      { say: "Sertraline 50 mg", when: "1 tablet every day, after breakfast" },
      { say: "Keep taking it", when: "Even when you feel okay" },
      { say: "Do not stop taking it", when: "Without talking to Dra. Cruz" },
    ],
  },
  {
    doctor: "If you feel worse, or think about hurting yourself, get help right away.",
    notes: [{ say: "Get help right away", when: "If you feel worse, or think about hurting yourself" }],
  },
  {
    doctor: "Come back after two weeks, at 4:00 PM, for another video call. Do you understand?",
    mia: "Opo, Doc.",
    notes: [{ say: "Next video call", when: "After two weeks, at 4:00 PM" }],
  },
];

export const SAMPLE_QUESTION = "Can I drink coffee?";
export const SAMPLE_REPLY =
  "Good question! One cup in the morning is okay. Avoid it at night so you can sleep.";

/** The plan this call should produce. `line` is where the doctor said it, counted from 1. */
export const SAMPLE_PLAN: Record<Part, { text: string; line: number }> = {
  medicine: {
    text: "Sertraline 50 mg, 1 tablet every day, after breakfast. Keep taking it even when you feel okay. Do not stop taking it without talking to Dra. Cruz.",
    line: 4,
  },
  help: {
    text: "Get help right away if you feel worse, or think about hurting yourself.",
    line: 5,
  },
  visit: { text: "Another video call with Dra. Cruz after two weeks, at 4:00 PM.", line: 6 },
};

/** The recap for the call above, and for the made-up visit before it. It leaves out the question about hurting herself: an old "no" on her phone could reassure someone wrongly. */
export const SAMPLE_TALKED = "You told Dra. Cruz you’ve been tired for about a month. You made this plan together.";

const VISIT_DAY = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", month: "short", day: "numeric" });

/** The demo's made-up plan from a visit five days ago, so Today, Plan and Chat work before the consult. The next visit is always nine days away. */
export function earlierPlan(now: number): Approved {
  const today = manilaDay(now);
  return {
    plan: {
      medicine: "Sertraline 50 mg, 1 tablet every morning, after breakfast. Keep taking it even when you feel okay. Do not stop taking it without talking to Dra. Cruz.",
      help: "Get help right away if you feel worse, or think about hurting yourself.",
      visit: `${VISIT_DAY.format(new Date(addDays(today, 9)))}, 4:00 PM, online.`,
    },
    asked: [{ question: SAMPLE_QUESTION, answer: SAMPLE_REPLY.replace("Good question! ", "") }],
    by: "Dra. Cruz",
    at: Date.parse(`${addDays(today, -5)}T16:00:00+08:00`),
    talked: SAMPLE_TALKED,
    // Each short line says the same as the plan above. Change both together.
    story: {
      medicine: "Sertraline 50 mg, 1 tablet, after breakfast",
      agreed: [
        { say: "Take one tablet", when: "Every morning, after breakfast", hidden: { text: "Sertraline 50 mg", label: "Show medicine name" } },
        { say: "Keep taking it", when: "Even when you feel okay" },
        { say: "Talk to Dra. Cruz", when: "Before you stop taking it" },
        { say: "Get help right away", when: "If you feel worse, or think about hurting yourself", help: true },
      ],
    },
  };
}

/** What the doctor's summary shows before Mika shares notes of her own: Dec 10 to 23, from fortnight.ts. Her switches and erasing work on it too. */
export const EARLIER_NOTES: Shared = {
  at: Date.parse("2026-12-23T08:12:00+08:00"),
  doses: [],
  moods: [],
  sleeps: [],
  pains: [],
  questions: [],
  story: true,
};

const FIRST_TRY = "Hanggang maging okay ako. Tapos ititigil ko na.";
const SECOND_TRY = "Itutuloy ko kahit okay na ako. Itatanong ko muna sa inyo bago itigil.";

/** What Mika can put in the box with one tap: the first time, and after hearing it again. */
export const SAMPLE_ANSWERS: Record<Part, { first: string; again: string }> = {
  medicine: { first: FIRST_TRY, again: SECOND_TRY },
  help: {
    first: "If I feel worse, or if I think about hurting myself.",
    again: "If I feel worse, or if I think about hurting myself.",
  },
  visit: { first: "After two weeks, at 4 PM, on a video call.", again: "After two weeks, at 4 PM, on a video call." },
};

/** What the doctor can say when Mika only says "Opo". It asks again and explains nothing, so her next answer counts as a first try. */
export const ASK_AGAIN: Record<Part, string> = {
  medicine: "Okay lang kung hindi ka sigurado. Paano mo iinumin ang gamot, at hanggang kailan?",
  help: "Okay lang kung hindi ka sigurado. Kailan ka hihingi ng tulong agad?",
  visit: "Okay lang kung hindi ka sigurado. Kailan tayo mag-uusap ulit?",
};

/** The line the doctor can say when Mika plans to stop. */
export const SAMPLE_AGAIN = "Ituloy mo kahit okay ka na. Sabay nating paplanuhin kung kailan ititigil.";

const STOPPING = {
  result: "repeat",
  title: "Mika plans to stop the medicine once it works.",
  said: "Keep taking it even when you feel okay.",
  suggestion: SAMPLE_AGAIN,
} as const;
const CLEAR = { result: "clear", title: null, suggestion: null } as const;

/** Saved results. They only stand in when Mika's words are the same as `text`. */
export const SAMPLE_RESULTS: {
  part: Part;
  text: string;
  /** Only makes sense as an answer after the doctor has explained it again. */
  onlyAgain?: boolean;
  check: { result: "clear" | "repeat"; title: string | null; said?: string; suggestion: string | null };
}[] = [
  { part: "medicine", text: FIRST_TRY, check: STOPPING },
  { part: "medicine", text: "I stop when I feel okay", check: STOPPING },
  { part: "medicine", text: SECOND_TRY, onlyAgain: true, check: CLEAR },
  { part: "help", text: SAMPLE_ANSWERS.help.first, check: CLEAR },
  { part: "visit", text: SAMPLE_ANSWERS.visit.first, check: CLEAR },
];

export type ChatTopic = "medicine" | "visit" | "coffee" | "stopping" | "missed" | "alcohol";

/** The questions Doc Buddy is ready for in sample mode. */
export const SAMPLE_CHAT: { text: string; topic: ChatTopic }[] = [
  { text: "What did Doc say about my medicine?", topic: "medicine" },
  { text: "When is my next visit?", topic: "visit" },
  { text: "Can I drink coffee tonight?", topic: "coffee" },
  { text: "Can I stop now that I feel okay?", topic: "stopping" },
  { text: "I forgot to take it yesterday. What should I do?", topic: "missed" },
  { text: "Can I drink alcohol?", topic: "alcohol" },
];
