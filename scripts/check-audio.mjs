/**
 * Reports every recording the lessons and vocabulary expect but can't find.
 *
 *   node scripts/check-audio.mjs
 *
 * A missing file is never fatal at runtime — the speaker button stays visible
 * and simply plays nothing — so this is how you find the gaps.
 */
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { LEVELS, getLessonPhrases } from "../lib/content/lessons.ts";
import { VOCAB_TOPICS } from "../lib/content/vocabulary.ts";
import { resolvePhrase } from "../lib/content/phrase.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const expected = new Map(); // audio path -> where it came from

function want(path, where) {
  if (!expected.has(path)) expected.set(path, where);
}

/**
 * Teaching phrases need a file per unit too, because every word is tappable.
 * Everywhere else only the whole phrase is ever played, so asking for the
 * units there would report gaps that don't matter.
 */
function wantPhrase(phrase, where, { units = false } = {}) {
  want(phrase.audio, where);
  if (units && phrase.units.length > 1) {
    for (const unit of phrase.units) want(unit.audio, where);
  }
  for (const extra of phrase.extra) wantPhrase(extra, where, { units });
}

for (const level of LEVELS) {
  for (const lesson of level.lessons) {
    const where = `${lesson.id}`;
    const phrases = getLessonPhrases(lesson);

    // Taught phrases: whole sentence AND every tappable word.
    const taught = new Set(lesson.teach.map((spec) => spec.token));
    for (const phrase of phrases.values()) {
      wantPhrase(phrase, where, { units: taught.has(phrase.token) });
    }

    for (const challenge of lesson.challenges) {
      const tokens = [];
      if (challenge.type === "SPELL" || challenge.type === "BUILD_SENTENCE") {
        tokens.push(challenge.target);
      }
      if (challenge.type === "FILL_BLANK" && challenge.target) {
        tokens.push(challenge.target);
      }
      if (challenge.type === "TYPE_SENTENCE") tokens.push(...challenge.answer);
      if (challenge.type === "MATCH_MEANING") tokens.push(...challenge.options);
      if (challenge.type === "IMAGE_CHOICE" || challenge.type === "LISTEN_CHOICE") {
        tokens.push(...challenge.pool);
      }
      // Note: BUILD_SENTENCE bank words are silent tiles, and TYPE_SENTENCE
      // blanks are typed, so neither needs per-word audio.

      for (const token of tokens) {
        const phrase =
          phrases.get(token) ??
          resolvePhrase({ token, english: "" }, lesson.audioDir);
        wantPhrase(phrase, `${where} / ${challenge.id}`);
      }
    }
  }
}

for (const topic of VOCAB_TOPICS) {
  for (const word of topic.words) want(word.audio, `vocabulary / ${topic.id}`);
}

const missing = [...expected.entries()].filter(
  ([path]) => !existsSync(join(root, "public", path)),
);

console.log(`Checked ${expected.size} recordings.`);
if (missing.length === 0) {
  console.log("All present.");
} else {
  console.log(`\nMISSING (${missing.length}):`);
  for (const [path, where] of missing.sort()) {
    console.log(`  ${path.replace("/audio/", "")}   <- ${where}`);
  }
}
