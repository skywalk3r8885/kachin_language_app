import type { LevelId } from "@/lib/content/types";

/** Everything we remember about a learner. */
export type Progress = {
  /** Bumped when the shape changes, so old saved data can be discarded. */
  version: number;
  hearts: number;
  /** XP. */
  points: number;
  streakCount: number;
  /** Local date, "YYYY-MM-DD". Null until the first lesson. */
  lastActiveDate: string | null;
  completedLessons: string[];
  /** Level suggested by the placement test; null until they take it. */
  placementLevel: LevelId | null;
  /** ISO timestamp the hearts clock last ticked from. */
  heartsUpdatedAt: string;
};

export const PROGRESS_VERSION = 1;

export const MAX_HEARTS = 5;

/** One heart comes back every 30 minutes. */
export const HEART_REFILL_MS = 30 * 60 * 1000;

/** Points charged in the shop for a full heart refill. */
export const REFILL_COST_POINTS = 50;

/** XP awarded per correct answer. */
export const POINTS_PER_CORRECT = 10;

export function createInitialProgress(): Progress {
  return {
    version: PROGRESS_VERSION,
    hearts: MAX_HEARTS,
    points: 0,
    streakCount: 0,
    lastActiveDate: null,
    completedLessons: [],
    placementLevel: null,
    heartsUpdatedAt: new Date().toISOString(),
  };
}

/**
 * Where progress lives.
 *
 * Today this is backed by localStorage (lib/progress/local-store.ts). To move
 * to Neon + Drizzle, write a second implementation whose methods call server
 * actions, and swap which one provider.tsx imports. No screen changes.
 */
export interface ProgressStore {
  load(): Promise<Progress>;
  save(progress: Progress): Promise<void>;
  clear(): Promise<void>;
}
