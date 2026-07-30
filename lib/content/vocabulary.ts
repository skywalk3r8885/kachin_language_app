import { LEVEL_1_LESSONS } from "./level-1";
import { resolvePhrase } from "./phrase";
import type { VocabTopic } from "./types";

/**
 * VOCABULARY
 * ==========
 * Derived from the Level 1 lessons rather than typed out again, so the
 * Vocabulary tab can never drift out of sync with what's actually taught.
 * Add a word to a lesson's `teach` list and it appears here automatically,
 * with the same translation, recording and picture.
 */

const TOPIC_ICONS: Record<string, string> = {
  "l1-greeting": "👋",
  "l1-family": "👨‍👩‍👧",
  "l1-school": "🏫",
  "l1-pet": "🐕",
  "l1-activities": "⚽",
  "l1-food": "🍆",
};

export const VOCAB_TOPICS: VocabTopic[] = LEVEL_1_LESSONS.map((lesson) => ({
  // "l1-greeting" -> "greeting", so URLs stay readable.
  id: lesson.id.replace(/^l1-/, ""),
  title: lesson.title,
  icon: TOPIC_ICONS[lesson.id] ?? "📚",
  words: lesson.teach.map((spec) => {
    const phrase = resolvePhrase(spec, lesson.audioDir);
    return {
      token: phrase.token,
      display: phrase.display,
      english: phrase.english,
      audio: phrase.audio,
      image: phrase.image,
    };
  }),
}));

export function getVocabTopic(id: string) {
  return VOCAB_TOPICS.find((topic) => topic.id === id);
}

export const VOCAB_WORD_COUNT = VOCAB_TOPICS.reduce(
  (total, topic) => total + topic.words.length,
  0,
);
