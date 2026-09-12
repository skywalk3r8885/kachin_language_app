/**
 * Comparing what a learner typed against the expected Kachin.
 *
 * Kept deliberately forgiving. The accented letters (Ǎ ǎ Ē ē È è) are part of
 * the correct spelling and are always shown when teaching, but they're awkward
 * to type on an ordinary keyboard — so "shakau" is accepted for "shǎkau".
 * Hyphens, spacing, case and punctuation are ignored for the same reason: the
 * point is whether they know the word, not whether they can find the key.
 */

/** Codepoints of the combining diacritical marks block. */
const COMBINING_START = 0x0300;
const COMBINING_END = 0x036f;

/** Punctuation and separators that shouldn't affect whether an answer counts. */
const IGNORED = new Set([
  " ",
  "\t",
  "\n",
  "-",
  "_",
  ".",
  ",",
  "!",
  "?",
  "'",
  '"',
]);

/**
 * "shǎkau" -> "shakau".
 *
 * NFD splits an accented letter into the base letter plus a separate combining
 * mark, so dropping the marks leaves the plain letter behind.
 */
export function foldAccents(value: string): string {
  return Array.from(value.normalize("NFD"))
    .filter((character) => {
      const code = character.codePointAt(0) ?? 0;
      return code < COMBINING_START || code > COMBINING_END;
    })
    .join("");
}

/** The form two answers are compared in. */
export function normaliseAnswer(value: string): string {
  return Array.from(foldAccents(value).toLowerCase())
    .filter((character) => !IGNORED.has(character))
    .join("");
}

export function answersMatch(a: string, b: string): boolean {
  return normaliseAnswer(a) === normaliseAnswer(b);
}
