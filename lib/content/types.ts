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

export type LevelId = 1 | 2 | 3 | 4;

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
  /** Phrase token of the finished sentence, when a recording exists. */
  target?: string;
  /** Translation to show on success where there's no recording to point at. */
  english?: string;
};

/**
 * Pick which of three Kachin phrases matches an English meaning.
 *
 * Every option carries a play button, so the learner can listen to all three
 * before deciding — that listening is the point of the exercise.
 */
export type MatchMeaningChallenge = {
  type: "MATCH_MEANING";
  id: string;
  /** Shown to the learner, e.g. 'Which phrase below is matched with "…"?' */
  question: string;
  /** Phrase tokens, in the order they should appear. */
  options: string[];
  /** Which token is right. */
  answer: string;
};

/**
 * Build a sentence from scattered words.
 *
 * Unlike ARRANGE_WORDS, the bank holds distractors that must be left out, so
 * the learner presses Check when they think they're done rather than the
 * engine auto-checking on the last tile.
 *
 * On success the full sentence plays, and a replay button stays available.
 */
export type BuildSentenceChallenge = {
  type: "BUILD_SENTENCE";
  id: string;
  /** Phrase token of the correct sentence — supplies the answer and audio. */
  target: string;
  /** Every word offered, including the ones that aren't needed. */
  words: string[];
};

/**
 * Type a sentence in Kachin, one blank per word.
 *
 * `target` may hold several sentences (its units split on "."), which render
 * on separate lines with a full stop after each. On success the sentences play
 * in order, and a replay button stays available.
 */
export type TypeSentenceChallenge = {
  type: "TYPE_SENTENCE";
  id: string;
  /** The English to translate. */
  prompt: string;
  /**
   * The answer, line by line. Each entry is one displayed line ending in a
   * full stop, and each unit inside it is one blank.
   *
   * An entry is usually one token — one sentence, one recording. Use an array
   * when several recordings share a line, as with "dai-majaw" which was
   * recorded on its own but reads as part of the sentence that follows it.
   */
  answer: (string | string[])[];
};

export type Challenge =
  | ImageChoiceChallenge
  | ListenChoiceChallenge
  | SpellChallenge
  | FillBlankChallenge
  | ArrangeWordsChallenge
  | MatchMeaningChallenge
  | BuildSentenceChallenge
  | TypeSentenceChallenge;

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
