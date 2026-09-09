/**
 * THE KACHIN ALPHABET
 * ===================
 * All 40 letters together — no vowel/consonant grouping. Just the letters.
 *
 * Recordings live in /public/audio/kachin_alphabets/ named after the letter
 * itself, diacritics included: A.mp3, Ǎ.mp3, NG.mp3, HKY.mp3. The path is
 * URL-encoded so the accented names survive the request.
 */

export const ALPHABET_TITLE = "AǍEĒÈ";
export const ALPHABET_SUBTITLE = "Learn the Jinghpaw Alphabets";

export type AlphabetLetter = {
  letter: string;
  audio: string;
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
  audio: `/audio/kachin_alphabets/${encodeURIComponent(letter)}.mp3`,
}));

export const ALPHABET_COUNT = ALPHABET_LETTERS.length;
