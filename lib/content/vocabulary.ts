import { LEVEL_1_LESSONS } from "./level-1";
import { resolvePhrase, type PhraseSpec } from "./phrase";
import type { VocabTopic } from "./types";

/**
 * VOCABULARY
 * ==========
 * Two sources, joined per topic:
 *
 *  1. Every word taught in the matching Level 1 lesson, derived automatically
 *     so the picture-words can never drift from what's actually taught.
 *  2. EXTRA_WORDS below — words introduced by the sentences in Levels 2-4.
 *
 * ⚠️ Only add a word here if YOU supplied its English. Loanwords that are just
 * the English word (burger, computer game) and proper names (Naw Ki, Lahtaw,
 * Molly) are deliberately left out — they aren't vocabulary to learn.
 *
 * `audioDir` says which lesson folder holds the recording, since these words
 * come from several levels.
 */

const TOPIC_ICONS: Record<string, string> = {
  "l1-greeting": "👋",
  "l1-family": "👨‍👩‍👧",
  "l1-school": "🏫",
  "l1-pet": "🐕",
  "l1-activities": "⚽",
  "l1-food": "🍆",
};

/** Keyed by the Level 1 lesson id the topic is built from. */
const EXTRA_WORDS: Record<string, PhraseSpec[]> = {
  "l1-greeting": [
    { token: "jahpawt", english: "morning", audioDir: "level_2_Greeting" },
    { token: "ngai-na", english: "my", audioDir: "level_2_Greeting" },
    { token: "nang", english: "you", audioDir: "level_2_Greeting" },
    { token: "nang-hte", english: "you (with)", audioDir: "level_4_Greeting" },
    { token: "shat-sha-ngut", english: "eaten", audioDir: "level_2_Greeting" },
    { token: "sai-i", english: "yet", audioDir: "level_2_Greeting" },
    { token: "rai-u-ga", english: "have", audioDir: "level_2_Greeting" },
    { token: "hkrum-zup", english: "meet", audioDir: "level_2_Greeting" },
    { token: "hkrum", english: "meet", audioDir: "level_4_Greeting" },
    { token: "bai", english: "again", audioDir: "level_4_Greeting" },
    { token: "ga-i", english: "let's", audioDir: "level_4_Greeting" },
    { token: "lu-ai-majaw", english: "to", audioDir: "level_2_Greeting" },
    { token: "amyu", english: "family name", audioDir: "level_4_Greeting" },
    { token: "hkam-kaja-ai", english: "I am well", audioDir: "level_3_Greeting" },
    { token: "gaw", english: "is", audioDir: "level_2_Greeting" },
    { token: "re", english: "is", audioDir: "level_2_Greeting" },
  ],
  "l1-family": [
    { token: "kana", english: "sister", audioDir: "level_2_Family" },
    { token: "ngai-kaw", english: "I", audioDir: "level_2_Family" },
    { token: "nang-kaw", english: "you", audioDir: "level_2_Family" },
    { token: "nga-ai", english: "have", audioDir: "level_2_Family" },
    { token: "langai", english: "a (one)", audioDir: "level_2_Family" },
    { token: "lahkawng", english: "two", audioDir: "level_2_Family" },
    { token: "asak", english: "old (age)", audioDir: "level_2_Family" },
    { token: "ning", english: "years", audioDir: "level_2_Family" },
    { token: "malishi-manga", english: "forty-five", audioDir: "level_2_Family" },
    { token: "jawng-sara", english: "a teacher", audioDir: "level_2_Family" },
    { token: "tsi-sarama", english: "a nurse", audioDir: "level_4_Family" },
    { token: "hte", english: "and / with", audioDir: "level_4_Family" },
  ],
  "l1-school": [
    { token: "wanleng", english: "train", audioDir: "level_2_School" },
    { token: "gara-hku", english: "how", audioDir: "level_4_School" },
    { token: "de", english: "to", audioDir: "level_2_School" },
    { token: "hta", english: "during", audioDir: "level_2_School" },
    { token: "grai", english: "so / very", audioDir: "level_2_School" },
    { token: "pyaw-ai", english: "happy", audioDir: "level_2_School" },
    { token: "sa-ai", english: "go", audioDir: "level_2_School" },
    { token: "sa", english: "go", audioDir: "level_2_School" },
    { token: "na", english: "will", audioDir: "level_2_School" },
  ],
  "l1-pet": [
    { token: "nyau-hpe", english: "cat", audioDir: "level_2_Pet" },
    { token: "shi-na", english: "her / its", audioDir: "level_4_Pet" },
    { token: "naw", english: "still", audioDir: "level_2_Pet" },
    { token: "kaji", english: "young", audioDir: "level_2_Pet" },
    { token: "tsawm", english: "beautiful", audioDir: "level_2_Pet" },
    { token: "ra-ai", english: "love", audioDir: "level_2_Pet" },
  ],
  "l1-activities": [
    { token: "daini", english: "today", audioDir: "level_2_Activities" },
    { token: "ginsup-ai", english: "play", audioDir: "level_2_Activities" },
    {
      token: "sharawng-ai",
      english: "love / enjoy",
      audioDir: "level_2_Activities",
    },
    { token: "dai-majaw", english: "so", audioDir: "level_4_Activities" },
  ],
  "l1-food": [
    { token: "shatmai-ntsin", english: "soup", audioDir: "level_4_Food" },
    { token: "htu", english: "pounded", audioDir: "level_2_Food" },
    { token: "sha-ai", english: "eat", audioDir: "level_2_Food" },
    { token: "kaw", english: "in", audioDir: "level_2_Food" },
    { token: "bang", english: "add", audioDir: "level_2_Food" },
    { token: "mayu-ai", english: "want to", audioDir: "level_2_Food" },
  ],
};

export const VOCAB_TOPICS: VocabTopic[] = LEVEL_1_LESSONS.map((lesson) => {
  const specs = [...lesson.teach, ...(EXTRA_WORDS[lesson.id] ?? [])];

  return {
    // "l1-greeting" -> "greeting", so URLs stay readable.
    id: lesson.id.replace(/^l1-/, ""),
    title: lesson.title,
    icon: TOPIC_ICONS[lesson.id] ?? "📚",
    words: specs.map((spec) => {
      const phrase = resolvePhrase(spec, lesson.audioDir);
      return {
        token: phrase.token,
        display: phrase.display,
        english: phrase.english,
        audio: phrase.audio,
        image: phrase.image,
      };
    }),
  };
});

export function getVocabTopic(id: string) {
  return VOCAB_TOPICS.find((topic) => topic.id === id);
}

export const VOCAB_WORD_COUNT = VOCAB_TOPICS.reduce(
  (total, topic) => total + topic.words.length,
  0,
);
