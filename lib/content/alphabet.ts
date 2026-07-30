/**
 * THE KACHIN ALPHABET
 * ===================
 * All 40 letters together — no vowel/consonant grouping. Just the letters.
 *
 * `audio` is a path under /public. Record a letter, drop the mp3 in
 * /public/audio/alphabet/ with the matching name, and the button starts making
 * sound. Until then the button is still there and still clicks — it's just
 * silent.
 */

export const ALPHABET_TITLE = "AǍEĒÈ";
export const ALPHABET_SUBTITLE = "Learn the Jinghpaw Alphabets";

export type AlphabetLetter = {
  letter: string;
  audio: string;
};

/** Filename-safe key for a letter: "Ǎ" -> "a-caron", "NG" -> "ng". */
const AUDIO_NAMES: Record<string, string> = {
  A: "a",
  "Ǎ": "a-caron",
  E: "e",
  "Ē": "e-macron",
  "È": "e-grave",
};

const LETTERS = [
  "A",
  "Ǎ",
  "E",
  "Ē",
  "È",
  "I",
  "O",
  "U",
  "AI",
  "AU",
  "AW",
  "OI",
  "B",
  "CHY",
  "D",
  "G",
  "GY",
  "H",
  "J",
  "K",
  "KY",
  "HK",
  "HKY",
  "L",
  "M",
  "N",
  "NG",
  "NY",
  "P",
  "HP",
  "HPY",
  "R",
  "S",
  "SH",
  "T",
  "TS",
  "HT",
  "W",
  "Y",
  "Z",
];

export const ALPHABET_LETTERS: AlphabetLetter[] = LETTERS.map((letter) => ({
  letter,
  audio: `/audio/alphabet/${AUDIO_NAMES[letter] ?? letter.toLowerCase()}.mp3`,
}));

export const ALPHABET_COUNT = ALPHABET_LETTERS.length;
