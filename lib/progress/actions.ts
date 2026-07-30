"use server";

import { desc } from "drizzle-orm";
import { eq } from "drizzle-orm";
import { auth, currentUser } from "@clerk/nextjs/server";

import { db } from "@/lib/db";
import { userProgress } from "@/lib/db/schema";
import type { LevelId } from "@/lib/content/types";

import { PROGRESS_VERSION, type Progress } from "./types";

/**
 * Server actions backing the database store.
 *
 * Every one of these is a no-op when there's no database or no signed-in user,
 * so the app degrades cleanly to browser-only storage rather than erroring.
 * The client never passes a user id — it's read from the Clerk session here,
 * so one learner can't read or write another's row.
 */

function rowToProgress(row: typeof userProgress.$inferSelect): Progress {
  return {
    version: PROGRESS_VERSION,
    hearts: row.hearts,
    points: row.points,
    streakCount: row.streakCount,
    lastActiveDate: row.lastActiveDate,
    completedLessons: row.completedLessons ?? [],
    placementLevel: (row.placementLevel as LevelId | null) ?? null,
    heartsUpdatedAt: row.heartsUpdatedAt.toISOString(),
  };
}

/** The signed-in learner's saved progress, or null if there's nothing to read. */
export async function loadServerProgress(): Promise<Progress | null> {
  if (!db) return null;

  const { userId } = await auth();
  if (!userId) return null;

  try {
    const [row] = await db
      .select()
      .from(userProgress)
      .where(eq(userProgress.userId, userId))
      .limit(1);

    return row ? rowToProgress(row) : null;
  } catch {
    // Network blip or unreachable database — the caller falls back to local.
    return null;
  }
}

/** Write the learner's progress. Returns false if it couldn't be saved. */
export async function saveServerProgress(progress: Progress): Promise<boolean> {
  if (!db) return false;

  const { userId } = await auth();
  if (!userId) return false;

  try {
    const user = await currentUser();
    const displayName =
      user?.firstName ?? user?.username ?? user?.fullName ?? "Learner";

    const values = {
      userId,
      displayName,
      hearts: progress.hearts,
      points: progress.points,
      streakCount: progress.streakCount,
      lastActiveDate: progress.lastActiveDate,
      completedLessons: progress.completedLessons,
      placementLevel: progress.placementLevel,
      heartsUpdatedAt: new Date(progress.heartsUpdatedAt),
      updatedAt: new Date(),
    };

    await db
      .insert(userProgress)
      .values(values)
      .onConflictDoUpdate({ target: userProgress.userId, set: values });

    return true;
  } catch {
    return false;
  }
}

export type LeaderboardEntry = {
  userId: string;
  displayName: string;
  points: number;
  streakCount: number;
};

/** Top learners by points. Empty when there's no database yet. */
export async function fetchLeaderboard(limit = 10): Promise<LeaderboardEntry[]> {
  if (!db) return [];

  try {
    const rows = await db
      .select({
        userId: userProgress.userId,
        displayName: userProgress.displayName,
        points: userProgress.points,
        streakCount: userProgress.streakCount,
      })
      .from(userProgress)
      .orderBy(desc(userProgress.points))
      .limit(limit);

    return rows.map((row) => ({
      userId: row.userId,
      displayName: row.displayName ?? "Learner",
      points: row.points,
      streakCount: row.streakCount,
    }));
  } catch {
    return [];
  }
}
