import { LEVEL_1_LESSONS } from "./level-1";
import { LEVEL_2_LESSONS } from "./level-2";
import { LEVEL_3_LESSONS } from "./level-3";
import { LEVEL_4_LESSONS } from "./level-4";
import { resolvePhrase, type ResolvedPhrase } from "./phrase";
import type { Lesson, Level, PlacementStep } from "./types";

/**
 * LESSONS
 * =======
 * Level content lives in level-1.ts and level-2.ts. This file assembles the
 * levels and provides the lookups the app uses.
 *
 * To publish a level, flip `published` to true.
 */

export const LEVELS: Level[] = [
  {
    id: 1,
    title: "Level 1",
    subtitle: "Single words — greetings, family, school, pets, food and more",
    published: true,
    lessons: LEVEL_1_LESSONS,
  },
  {
    id: 2,
    title: "Level 2",
    subtitle: "Full sentences — say them, complete them, and build them",
    published: true,
    lessons: LEVEL_2_LESSONS,
  },
  {
    id: 3,
    title: "Level 3",
    subtitle: "Test yourself — match meanings and build sentences",
    published: true,
    lessons: LEVEL_3_LESSONS,
  },
  {
    id: 4,
    title: "Level 4",
    subtitle: "Longer passages — learn them, then write them in Kachin",
    published: true,
    lessons: LEVEL_4_LESSONS,
  },
];

/**
 * Every phrase a lesson can show, keyed by token — taught words plus the
 * extras that only appear as wrong answers. Resolved against the lesson's
 * own audio folder.
 */
export function getLessonPhrases(lesson: Lesson): Map<string, ResolvedPhrase> {
  const entries = [...lesson.teach, ...(lesson.extras ?? [])].map(
    (spec) => [spec.token, resolvePhrase(spec, lesson.audioDir)] as const,
  );
  return new Map(entries);
}

/** The taught phrases, in authoring order. */
export function getTeachPhrases(lesson: Lesson): ResolvedPhrase[] {
  return lesson.teach.map((spec) => resolvePhrase(spec, lesson.audioDir));
}

/**
 * Resolve a token a challenge refers to.
 *
 * Prefers the lesson's registry (so authored glosses and display overrides
 * apply), and falls back to resolving the bare token against the lesson's
 * audio folder — which is all a typing test needs, since the token itself
 * already describes the words and their recordings.
 */
export function resolveLessonToken(
  lesson: Lesson,
  phrases: Map<string, ResolvedPhrase>,
  token: string,
): ResolvedPhrase {
  return (
    phrases.get(token) ?? resolvePhrase({ token, english: "" }, lesson.audioDir)
  );
}

export function getLevel(id: number) {
  return LEVELS.find((level) => level.id === id);
}

export function getLesson(lessonId: string) {
  for (const level of LEVELS) {
    const lesson = level.lessons.find((l) => l.id === lessonId);
    if (lesson) return { level, lesson };
  }
  return undefined;
}

/** Lesson ids in published levels — used for progress totals. */
export function allLessonIds() {
  return LEVELS.flatMap((level) =>
    level.published ? level.lessons.map((lesson) => lesson.id) : [],
  );
}

/**
 * PLACEMENT TEST
 * ==============
 * "How much do you know?" — asked before the learner picks a level.
 */
export const PLACEMENT_STEPS: PlacementStep[] = [
  {
    id: "start",
    question: "Do you know, or can you read, these words?",
    detail: "Anu, Shani, Jawng",
    onYes: { next: "second" },
    onNo: { level: 1 },
  },
  {
    id: "second",
    // `question` is the English instruction; `detail` is the Kachin shown in
    // the highlighted box. Step 1 does the same.
    question: "Do you understand this greeting?",
    detail: "Hkam kaja nga ai i",
    onYes: { next: "third" },
    onNo: { level: 2 },
  },
  {
    id: "third",
    question: "Can you hold a short conversation in Kachin?",
    onYes: { level: 3 },
    onNo: { level: 2 },
  },
];

export const PLACEMENT_FIRST_STEP = "start";

export function getPlacementStep(id: string) {
  return PLACEMENT_STEPS.find((step) => step.id === id);
}
