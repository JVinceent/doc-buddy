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
