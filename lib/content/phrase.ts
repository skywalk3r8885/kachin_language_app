/**
 * THE TOKEN GRAMMAR
 * =================
 * Every Kachin word and sentence in this app is written as a *token*, using
 * the same convention as the recording filenames. The token is the single
 * source of truth for display text, audio paths, and which parts a learner can
 * tap individually.
 *
 *   "-"  joins syllables into ONE unit with ONE sound file
 *        "jahpawt-manap"  -> one unit, plays jahpawt-manap.mp3
 *
 *   "_"  separates DISTINCT units, each with its own sound file, and the whole
 *        token also has a file of its own
 *        "shani_ka-ang"   -> units "shani" + "ka-ang"
 *                            taps play shani.mp3 / ka-ang.mp3
 *                            the phrase button plays shani_ka-ang.mp3
 *
 * Display strips both separators and capitalises the first letter:
 *   "ngwi-pyaw-ai"                -> "Ngwi pyaw ai"
 *   "ngai-na_mying_gaw_nawki_re"  -> "Ngai na mying gaw nawki re"
 *
 * Anything that shouldn't follow that rule (proper nouns, accented spellings)
 * is overridden per unit with `unitDisplay`, or for the whole phrase with
 * `display`.
 */

/** How a phrase is authored in the content files. */
export type PhraseSpec = {
  /** Audio + lookup key, e.g. "shani_ka-ang". Must match the mp3 filename. */
  token: string;
  /** Full English meaning of the whole phrase. */
  english: string;
  /** English meaning per unit, keyed by unit token. Shown on hover/tap. */
  glosses?: Record<string, string>;
  /** Display override per unit, e.g. { nawki: "Naw Ki" }. */
  unitDisplay?: Record<string, string>;
  /** Display override for the whole phrase, e.g. "Shǎba si". */
  display?: string;
  /**
   * Units that share one meaning — e.g. "gaw" and "re" both mean "is".
   * They're underlined together so the learner sees they belong to each other.
   */
  linked?: string[][];
  /** Path under /public, e.g. "/images/words/shani.png". */
  image?: string;
  /**
   * Pull this phrase's audio from a different folder than its lesson.
   * Used when a word is only recorded under another topic.
   */
  audioDir?: string;
  /**
   * Further sentence tokens taught on the same card (Level 4 teaches two or
   * three sentences together). Each gets its own line and its own play button;
   * they share the glosses above.
   */
  extraTokens?: string[];
};

export type ResolvedUnit = {
  token: string;
  display: string;
  gloss?: string;
  /** Full URL path, e.g. "/audio/level_1_Greeting/ka-ang.mp3". */
  audio: string;
  /** True when this unit shares its meaning with another in the phrase. */
  linked: boolean;
};

export type ResolvedPhrase = {
  token: string;
  display: string;
  english: string;
  /** Audio for the whole phrase. */
  audio: string;
  units: ResolvedUnit[];
  image?: string;
  /** True when the phrase is a single unit, so there's nothing to break down. */
  single: boolean;
  /** Further sentences on the same card, resolved the same way. */
  extra: ResolvedPhrase[];
};

/** "ka-ang" -> "ka ang" */
export function unitToDisplay(token: string) {
  return token.replace(/-/g, " ");
}

function capitalise(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Split a token into its units on "_". */
export function splitUnits(token: string) {
  return token.split("_").filter(Boolean);
}

/**
 * Turn an authored phrase into everything the UI needs.
 * `audioDir` is the folder under /public/audio for the lesson, e.g.
 * "level_1_Greeting".
 */
export function resolvePhrase(spec: PhraseSpec, audioDir: string): ResolvedPhrase {
  const dir = spec.audioDir ?? audioDir;
  const unitTokens = splitUnits(spec.token);

  const linkedTokens = new Set((spec.linked ?? []).flat());

  const units: ResolvedUnit[] = unitTokens.map((token) => ({
    token,
    display: spec.unitDisplay?.[token] ?? unitToDisplay(token),
    gloss: spec.glosses?.[token],
    audio: `/audio/${dir}/${token}.mp3`,
    linked: linkedTokens.has(token),
  }));

  // A whole-phrase `display` on a single-unit phrase (e.g. "Shǎba si") is
  // really a spelling for that one unit — push it down, or the UI would render
  // the units and lose the override.
  if (spec.display && units.length === 1 && !spec.unitDisplay?.[units[0].token]) {
    units[0].display = spec.display;
  }

  // The sentence is capitalised where it starts, not on every unit.
  if (units.length > 0) {
    units[0].display = capitalise(units[0].display);
  }

  const display = spec.display ?? units.map((unit) => unit.display).join(" ");

  return {
    token: spec.token,
    display,
    english: spec.english,
    audio: `/audio/${dir}/${spec.token}.mp3`,
    units,
    image: spec.image,
    single: units.length === 1,
    // Extra sentences reuse the same glosses and displays, so a word means the
    // same thing wherever it appears on the card.
    extra: (spec.extraTokens ?? []).map((token) =>
      resolvePhrase(
        { ...spec, token, extraTokens: undefined, image: undefined },
        dir,
      ),
    ),
  };
}

/** Resolve a whole list against one lesson folder. */
export function resolvePhrases(specs: PhraseSpec[], audioDir: string) {
  return specs.map((spec) => resolvePhrase(spec, audioDir));
}
