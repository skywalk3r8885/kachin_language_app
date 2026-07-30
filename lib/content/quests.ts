import type { Progress } from "@/lib/progress/types";
import { currentStreak } from "@/lib/progress/rules";

/**
 * QUESTS / MILESTONES
 * ===================
 * Each quest reads the learner's progress and reports how far along they are.
 * Add one by appending to the array — the Achievements page renders whatever
 * is here.
 */

export type Quest = {
  id: string;
  title: string;
  description: string;
  icon: string;
  /** Current value and the target to hit. */
  measure: (progress: Progress) => { value: number; target: number };
};

export const QUESTS: Quest[] = [
  {
    id: "first-lesson",
    title: "Finish your first lesson",
    description: "Complete any lesson from start to end.",
    icon: "🎯",
    measure: (progress) => ({
      value: Math.min(progress.completedLessons.length, 1),
      target: 1,
    }),
  },
  {
    id: "points-50",
    title: "Earn 50 points",
    description: "Enough to refill your hearts in the shop.",
    icon: "💚",
    measure: (progress) => ({ value: Math.min(progress.points, 50), target: 50 }),
  },
  {
    id: "streak-3",
    title: "Reach a 3 day streak",
    description: "Practise three days in a row.",
    icon: "🔥",
    measure: (progress) => ({
      value: Math.min(currentStreak(progress), 3),
      target: 3,
    }),
  },
  {
    id: "points-250",
    title: "Earn 250 points",
    description: "You're getting serious now.",
    icon: "🏆",
    measure: (progress) => ({ value: Math.min(progress.points, 250), target: 250 }),
  },
  {
    id: "streak-7",
    title: "Reach a 7 day streak",
    description: "A full week of Kachin.",
    icon: "📅",
    measure: (progress) => ({
      value: Math.min(currentStreak(progress), 7),
      target: 7,
    }),
  },
];
