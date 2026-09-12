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
 *  2. EXTRA_WORDS below — extra words worth learning on their own.
 *
 * This is a *browsable word list*, not a grammar reference: particles and
 * connectors that only make sense inside a sentence (gaw, re, hte, kaw, de,
 * grai …) are deliberately left out, along with loanwords that are just the
 * English word (burger, computer game) and proper names.
 *
 * ⚠️ Only add a word here if YOU supplied its English.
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
    {
      token: "amyu",
      english: "family name",
      audioDir: "level_4_Greeting",
      // Shares the "name" picture — it's the same idea.
      image: "/images/words/mying.png",
    },
    {
      token: "hkam-kaja-ai",
      english: "I am well",
      audioDir: "level_3_Greeting",
      image: "/images/words/ngwi-pyaw-ai.png",
    },
  ],
  "l1-family": [],
  "l1-school": [
    {
      token: "jawng-sara",
      english: "Teacher",
      audioDir: "level_2_Family",
      image: "/images/sentences/jawng-sara.png",
    },
  ],
  "l1-pet": [],
  "l1-activities": [],
  "l1-food": [
    {
      token: "shatmai-ntsin",
      english: "soup",
      audioDir: "level_4_Food",
      image: "/images/words/shatmai-ntsin.png",
    },
    {
      token: "sha-ai",
      english: "eat",
      audioDir: "level_2_Food",
      image: "/images/words/sha-ai.png",
    },
  ],
};

/**
 * Display order per topic, by token. Anything not listed keeps its natural
 * order and follows the listed words.
 */
const TOPIC_ORDER: Record<string, string[]> = {
  "l1-family": ["anu", "awa", "kahpu", "kashawng", "kanau", "kahpu-kanau"],
  "l1-food": [
    "nai",
    "shaba-si",
    "shakau-hkyeng",
    "shakau-hparaw",
    "bahkri-si",
    "shatmai-ntsin",
    "sha-ai",
    "ra-sha-ai",
    "nra-sha-ai",
    "mu-ai",
  ],
  "l1-greeting": [
    "hkam-kaja-i",
    "hkam-kaja-ai",
    "ngwi-pyaw-ai",
    "chyeju-kaba",
    "kabu-ai",
    "mying",
    "amyu",
    "jahpawt-manap",
    "shani",
    "shani_ka-ang",
    "shana",
    "shana_yuptung",
  ],
};

export const VOCAB_TOPICS: VocabTopic[] = LEVEL_1_LESSONS.map((lesson) => {
  const specs = [...lesson.teach, ...(EXTRA_WORDS[lesson.id] ?? [])];

  const order = TOPIC_ORDER[lesson.id];
  if (order) {
    const rank = (token: string) => {
      const index = order.indexOf(token);
      return index === -1 ? order.length : index;
    };
    specs.sort((a, b) => rank(a.token) - rank(b.token));
  }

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
