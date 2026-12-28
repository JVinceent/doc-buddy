/** Lower case, no accents or punctuation, single spaces. */
export function plain(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’‘`]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** The same words in the same order. Capitals and punctuation do not matter. */
export function sameWords(a: string, b: string): boolean {
  return plain(a) === plain(b);
}

/** The sample story is written about Mika. For anyone who signed up, her name gives way to theirs. */
export const SAMPLE_NAME = "Mika";
export const named = (text: string, name: string) => (name === SAMPLE_NAME ? text : text.replace(/\bMika\b/g, () => name));

const SHORT_FORMS = /\b(dra?|mrs?|ms|mg|ml|hal)$/i;

/** The first sentence, then the rest. A short form like "Dra." does not end one. */
export function firstSentence(text: string): [string, string] {
  for (const end of text.matchAll(/[.!?]\s+/g)) {
    if (!SHORT_FORMS.test(text.slice(0, end.index))) return [text.slice(0, end.index + 1), text.slice(end.index + end[0].length)];
  }
  return [text, ""];
}
