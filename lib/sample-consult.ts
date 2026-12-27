import { addDays, manilaDay } from "./day";
import type { Approved, CallNote, Line, Part, Shared } from "./types";

/**
 * A made-up consult. Mika and Dra. Cruz are not real people.
 * Needs a real doctor's check: the medicine, coffee and warning lines.
 * `notes` is what Doc Buddy writes down, and how long after the line starts. Each says the same as the line. Change both together.
 * `again` is what the doctor could say when Mika isn't sure about it.
 */
export const SAMPLE_CALL: (Line & { ms: number; notes?: (CallNote & { after: number; again: string })[] })[] = [
  { who: "doctor", text: "Hi Mika, how have you been these past few weeks?", ms: 3000 },
  { who: "mia", text: "I’m always tired, Doc. It’s been about a month.", ms: 3000 },
  {
    who: "doctor",
    text: "Thank you for telling me. I ask everyone this: do you ever think about hurting yourself?",
    ms: 3000,
  },
  { who: "mia", text: "No, Doc.", ms: 3000 },
  {
    who: "doctor",
    text: "Okay, this is our plan. One tablet every day, after breakfast. Keep taking it even when you feel okay. Don’t stop taking it without talking to me first.",
    // Long enough to read each note before the next one takes its place.
    ms: 12_000,
    notes: [
      { after: 600, say: "Take 1 tablet", when: "Every day, after breakfast", again: "One tablet only, once a day. Eat breakfast first, then take it." },
      {
        after: 4400,
        say: "Keep taking it",
        when: "Even when you feel okay",
        again: "On days when you feel okay, still take it. We’ll decide together when to stop.",
      },
      {
        after: 8200,
        say: "Do not stop taking it",
        when: "Without talking to Dra. Cruz",
        again: "If you want to stop, talk to me first. We’ll plan it together.",
      },
    ],
  },
  {
    who: "doctor",
    text: "If you feel worse, or think about hurting yourself, get help right away.",
    ms: 6000,
    notes: [
      {
        after: 1200,
        say: "Get help right away",
        when: "If you feel worse, or think about hurting yourself",
        again: "Don’t wait for our next visit. Tap Help in Doc Buddy to see who to call, any time.",
      },
    ],
  },
  {
    who: "doctor",
    text: "Come back after two weeks, at 4:00 PM, for another video call. Do you understand?",
    ms: 6000,
    notes: [
      { after: 1200, say: "Next video call", when: "After two weeks, at 4:00 PM", again: "We’ll talk again two weeks from now, at 4:00 PM, on a video call like this one." },
    ],
  },
  { who: "mia", text: "Yes, Doc.", ms: 3000 },
];

/** The whole plan has been said once this many lines have played. */
export const PLAN_SAID_AFTER = 7;

export const SAMPLE_QUESTION = "Can I drink coffee?";
export const SAMPLE_REPLY =
  "Good question! One cup in the morning is okay. Avoid it at night so you can sleep.";

/** The plan this call should produce. `line` is where the doctor said it. */
export const SAMPLE_PLAN: Record<Part, { text: string; line: number }> = {
  medicine: {
    text: "1 tablet every day, after breakfast. Keep taking it even when you feel okay. Do not stop taking it without talking to Dra. Cruz.",
    line: 5,
  },
  help: {
    text: "Get help right away if you feel worse, or think about hurting yourself.",
    line: 6,
  },
  visit: { text: "Another video call with Dra. Cruz after two weeks, at 4:00 PM.", line: 7 },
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
