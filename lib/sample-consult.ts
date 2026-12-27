import type { Approved, Line, Part } from "./types";

/**
 * A made-up consult. Mika and Dra. Cruz are not real people.
 * Needs a real doctor's check: the medicine, coffee and warning lines.
 */
export const SAMPLE_CALL: (Line & { ms: number })[] = [
  { who: "doctor", text: "Hi Mika, kumusta ka nitong mga nakaraang linggo?", ms: 3000 },
  { who: "mia", text: "Lagi po akong pagod, Doc. Mga isang buwan na po.", ms: 3000 },
  {
    who: "doctor",
    text: "Salamat sa pagsabi. Tinatanong ko ito sa lahat: naiisip mo bang saktan ang sarili mo?",
    ms: 3000,
  },
  { who: "mia", text: "Hindi po, Doc.", ms: 3000 },
  {
    who: "doctor",
    text: "Sige, ito ang plano natin. Isang tableta araw-araw, pagkatapos ng almusal. Huwag mong ititigil nang hindi tayo nag-uusap.",
    ms: 5000,
  },
  {
    who: "doctor",
    text: "Kung lumala ang pakiramdam mo, o maisip mong saktan ang sarili mo, humingi ka agad ng tulong.",
    ms: 5000,
  },
  { who: "doctor", text: "Balik ka after two weeks, video call ulit tayo. Naintindihan mo?", ms: 5000 },
  { who: "mia", text: "Opo.", ms: 3000 },
];

/** The whole plan has been said once this many lines have played. */
export const PLAN_SAID_AFTER = 7;

export const SAMPLE_QUESTION = "Pwede po ba akong magkape?";
export const SAMPLE_REPLY =
  "Good question! Isang tasa sa umaga, okay lang. Iwasan mo sa gabi para makatulog ka.";

/** The plan this call should produce. `line` is where the doctor said it. */
export const SAMPLE_PLAN: Record<Part, { text: string; line: number }> = {
  medicine: {
    text: "1 tableta araw-araw, pagkatapos ng almusal. Huwag ititigil nang hindi kausap si Dra. Cruz.",
    line: 5,
  },
  help: {
    text: "Humingi agad ng tulong kung lumala ang pakiramdam mo, o maisip mong saktan ang sarili mo.",
    line: 6,
  },
  visit: { text: "Video call ulit kay Dra. Cruz pagkalipas ng dalawang linggo.", line: 7 },
};

/** The demo's made-up plan from an earlier visit, so Today, Plano and Chat work before the consult. */
export const EARLIER_PLAN: Approved = {
  plan: {
    medicine: "Sertraline 50 mg, 1 tableta tuwing umaga, pagkatapos mag-almusal. Ituloy kahit okay ka na.",
    help: "Humingi agad ng tulong kung naiisip mong saktan ang sarili mo, sobrang balisa ka o hindi mapakali, o ilang gabi ka nang halos walang tulog.",
    visit: "Miyerkules, Dec 23, 4:00 PM, online.",
  },
  asked: [],
  by: "Dra. Cruz",
  at: Date.parse("2026-12-09T16:00:00+08:00"),
  story: { day: 5, hello: "Magandang umaga", medicine: "Sertraline 50 mg, 1 tableta, pagkatapos mag-almusal" },
};

const FIRST_TRY = "Isa po araw-araw, pagkatapos ng almusal. Tapos ititigil ko po pag okay na ako?";
const SECOND_TRY = "Ah, sige po. Hindi ko po ititigil nang hindi kayo kausap.";

/** What Mika can put in the box with one tap: the first time, and after hearing it again. */
export const SAMPLE_ANSWERS: Record<Part, { first: string; again: string }> = {
  medicine: { first: FIRST_TRY, again: SECOND_TRY },
  help: {
    first: "Pag lumala po, o pag naisip kong saktan ang sarili ko.",
    again: "Pag lumala po, o pag naisip kong saktan ang sarili ko.",
  },
  visit: { first: "After two weeks po, video call.", again: "After two weeks po, video call." },
};

const STOPPING = {
  result: "repeat",
  note: "when to stop the medicine",
  suggestion: "Kahit okay na ang pakiramdam mo, ituloy mo muna. Mag-usap muna tayo bago ka tumigil.",
} as const;
const CLEAR = { result: "clear", note: null, suggestion: null } as const;

/** Saved results. They only stand in when Mika's words are the same as `text`. */
export const SAMPLE_RESULTS: {
  part: Part;
  text: string;
  /** Only makes sense as an answer after the doctor has explained it again. */
  onlyAgain?: boolean;
  check: { result: "clear" | "repeat"; note: string | null; suggestion: string | null };
}[] = [
  { part: "medicine", text: FIRST_TRY, check: STOPPING },
  { part: "medicine", text: "ititigil ko po pag okay na ako", check: STOPPING },
  { part: "medicine", text: SECOND_TRY, onlyAgain: true, check: CLEAR },
  { part: "help", text: SAMPLE_ANSWERS.help.first, check: CLEAR },
  { part: "visit", text: SAMPLE_ANSWERS.visit.first, check: CLEAR },
];

export type ChatTopic = "medicine" | "visit" | "coffee" | "stopping" | "missed" | "alcohol";

/** The questions Doc Buddy is ready for in sample mode. */
export const SAMPLE_CHAT: { text: string; topic: ChatTopic }[] = [
  { text: "Ano nga ulit ang sabi ni Doc sa gamot?", topic: "medicine" },
  { text: "Kailan ang balik ko?", topic: "visit" },
  { text: "Pwede ba akong magkape mamayang gabi?", topic: "coffee" },
  { text: "Pwede na ba akong tumigil kasi okay na ako?", topic: "stopping" },
  { text: "Nakalimutan kong uminom kahapon. Ano ang gagawin ko?", topic: "missed" },
  { text: "Pwede ba ang alak?", topic: "alcohol" },
];
