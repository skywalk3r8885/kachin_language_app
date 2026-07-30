import type { PhraseSpec } from "./phrase";

/**
 * Content types for the Kachin Language App.
 *
 * Everything the learner sees is data, not code. To add a lesson, a word or a
 * question you edit the files in lib/content/ — you never touch a React
 * component.
 *
 * Kachin words are written as *tokens* using the recording-filename
 * convention. See lib/content/phrase.ts for the full grammar.
 */

export type LevelId = 1 | 2 | 3;

/**
 * Pick the word that matches the picture.
 *
 * `pool` holds several phrase tokens; one is chosen at random each attempt to
 * be the answer, and the whole pool is shown as options. So retaking a lesson
 * tests a different word without authoring a second question.
 */
export type ImageChoiceChallenge = {
  type: "IMAGE_CHOICE";
  id: string;
  question: string;
  pool: string[];
};

/** Same idea, but the prompt is a recording instead of a picture. */
export type ListenChoiceChallenge = {
  type: "LISTEN_CHOICE";
  id: string;
  question: string;
  pool: string[];
};

/**
 * Rearrange Kachin alphabet chunks into the word. The picture is the only
 * clue — the word itself isn't shown.
 * `chunks` is the CORRECT order; the engine shuffles it.
 */
export type SpellChallenge = {
  type: "SPELL";
  id: string;
  /** Phrase token being spelled — supplies the image, audio and answer text. */
  target: string;
  chunks: string[];
};

/**
 * A sentence with one word missing. Write the gap as "...." in `sentence`.
 * More than one option can be right (`answers` lists every acceptable one).
 */
export type FillBlankChallenge = {
  type: "FILL_BLANK";
  id: string;
  /** Display-form sentence containing "....", e.g. "Ngwi pyaw ai ...." */
  sentence: string;
  options: string[];
  answers: string[];
  /** Optional phrase token, for an image and a "play the sentence" button. */
  target?: string;
};

/**
 * Drag scrambled words into a complete sentence.
 * `answers` holds every accepted ordering — some sentences are correct more
 * than one way.
 */
export type ArrangeWordsChallenge = {
  type: "ARRANGE_WORDS";
  id: string;
  words: string[];
  answers: string[][];
  target?: string;
};

export type Challenge =
  | ImageChoiceChallenge
  | ListenChoiceChallenge
  | SpellChallenge
  | FillBlankChallenge
  | ArrangeWordsChallenge;

export type ChallengeType = Challenge["type"];

export type Lesson = {
  id: string;
  title: string;
  description: string;
  /** Folder under /public/audio holding this lesson's mp3s. */
  audioDir: string;
  /** Phrases taught, in order. */
  teach: PhraseSpec[];
  /** Teaching cards shown per page before "Next". */
  teachPageSize: number;
  /** Shuffle the teaching order each attempt (used for Level 2 sentences). */
  teachShuffle?: boolean;
  /** Phrases that only ever appear as wrong answers. */
  extras?: PhraseSpec[];
  challenges: Challenge[];
};

export type Level = {
  id: LevelId;
  title: string;
  subtitle: string;
  /** false shows "Coming soon" on Learn and blocks the lesson routes. */
  published: boolean;
  lessons: Lesson[];
};

export type VocabTopic = {
  id: string;
  title: string;
  icon: string;
  /** Resolved from the lesson content — see lib/content/vocabulary.ts. */
  words: {
    token: string;
    display: string;
    english: string;
    audio: string;
    image?: string;
  }[];
};

/** One step of the placement test. */
export type PlacementStep = {
  id: string;
  question: string;
  detail?: string;
  onYes: { next: string } | { level: LevelId };
  onNo: { next: string } | { level: LevelId };
};

export type { PhraseSpec, ResolvedPhrase, ResolvedUnit } from "./phrase";
