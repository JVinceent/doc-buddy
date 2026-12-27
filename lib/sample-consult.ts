import type { Line } from "./types";

/**
 * A made-up consult. Mia and Dra. Cruz are not real people.
 * Needs a real doctor's check: the medicine, coffee and warning lines.
 */
export const SAMPLE_CALL: (Line & { ms: number })[] = [
  { who: "doctor", text: "Hi Mia, kumusta ka nitong mga nakaraang linggo?", ms: 3000 },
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
