import type { LevelId } from "@/lib/content/types";

import {
  HEART_REFILL_MS,
  MAX_HEARTS,
  POINTS_PER_CORRECT,
  REFILL_COST_POINTS,
  type Progress,
} from "./types";

/**
 * The game rules, as pure functions: Progress in, Progress out.
 *
 * Keeping them free of React and free of storage means they survive the move
 * to a database untouched, and they're trivial to unit-test.
 */

/** Local calendar date as "YYYY-MM-DD". */
export function dateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Whole days from `from` to `to`, both "YYYY-MM-DD". */
export function daysBetween(from: string, to: string): number {
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  const fromMs = Date.UTC(fy, fm - 1, fd);
  const toMs = Date.UTC(ty, tm - 1, td);
  return Math.round((toMs - fromMs) / 86_400_000);
}

/**
 * Give back any hearts earned by waiting. Call this on load and before
 * anything that reads `hearts`.
 */
export function applyHeartRefill(progress: Progress, now = Date.now()): Progress {
  if (progress.hearts >= MAX_HEARTS) {
    return { ...progress, heartsUpdatedAt: new Date(now).toISOString() };
  }

  const since = new Date(progress.heartsUpdatedAt).getTime();
  if (!Number.isFinite(since)) {
    return { ...progress, heartsUpdatedAt: new Date(now).toISOString() };
  }

  const earned = Math.floor((now - since) / HEART_REFILL_MS);
  if (earned <= 0) return progress;

  const hearts = Math.min(MAX_HEARTS, progress.hearts + earned);
  const gained = hearts - progress.hearts;

  return {
    ...progress,
    hearts,
    // Credit only the time actually spent, so partial progress isn't lost.
    heartsUpdatedAt:
      hearts >= MAX_HEARTS
        ? new Date(now).toISOString()
        : new Date(since + gained * HEART_REFILL_MS).toISOString(),
  };
}

/** Milliseconds until the next heart, or null when hearts are full. */
export function msUntilNextHeart(progress: Progress, now = Date.now()): number | null {
  if (progress.hearts >= MAX_HEARTS) return null;
  const since = new Date(progress.heartsUpdatedAt).getTime();
  if (!Number.isFinite(since)) return HEART_REFILL_MS;
  return Math.max(0, since + HEART_REFILL_MS - now);
}

export function loseHeart(progress: Progress): Progress {
  if (progress.hearts <= 0) return progress;

  const wasFull = progress.hearts >= MAX_HEARTS;
  return {
    ...progress,
    hearts: progress.hearts - 1,
    // Dropping from full starts the refill clock.
    heartsUpdatedAt: wasFull ? new Date().toISOString() : progress.heartsUpdatedAt,
  };
}

export function addPoints(progress: Progress, amount = POINTS_PER_CORRECT): Progress {
  return { ...progress, points: progress.points + amount };
}

/** Buy a full heart refill with XP. Returns null when they can't afford it. */
export function buyHeartRefill(progress: Progress): Progress | null {
  if (progress.points < REFILL_COST_POINTS) return null;
  if (progress.hearts >= MAX_HEARTS) return null;

  return {
    ...progress,
    points: progress.points - REFILL_COST_POINTS,
    hearts: MAX_HEARTS,
    heartsUpdatedAt: new Date().toISOString(),
  };
}

/**
 * Record activity for today and roll the streak forward.
 * Same day = no change. Next day = +1. Any longer gap = back to 1.
 */
export function touchStreak(progress: Progress, today = dateKey()): Progress {
  if (progress.lastActiveDate === today) return progress;

  const gap = progress.lastActiveDate
    ? daysBetween(progress.lastActiveDate, today)
    : null;

  return {
    ...progress,
    lastActiveDate: today,
    streakCount: gap === 1 ? progress.streakCount + 1 : 1,
  };
}

/**
 * A streak only still counts if they were active today or yesterday —
 * otherwise it's already broken, we just haven't written that down yet.
 */
export function currentStreak(progress: Progress, today = dateKey()): number {
  if (!progress.lastActiveDate) return 0;
  const gap = daysBetween(progress.lastActiveDate, today);
  return gap <= 1 ? progress.streakCount : 0;
}

export function completeLesson(progress: Progress, lessonId: string): Progress {
  if (progress.completedLessons.includes(lessonId)) return progress;
  return {
    ...progress,
    completedLessons: [...progress.completedLessons, lessonId],
  };
}

export function setPlacementLevel(progress: Progress, level: LevelId): Progress {
  return { ...progress, placementLevel: level };
}
