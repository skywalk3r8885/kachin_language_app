"use server";

import { desc, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { auth, currentUser } from "@clerk/nextjs/server";

import { db } from "@/lib/db";
import { userProgress } from "@/lib/db/schema";
import {
  GUEST_ID_COOKIE,
  GUEST_NAME_COOKIE,
  isGuestId,
  sanitiseName,
} from "@/lib/guest";
import type { LevelId } from "@/lib/content/types";

import { normaliseAnswer } from "@/lib/content/compare";

import { PROGRESS_VERSION, type Progress } from "./types";

/**
 * Server actions backing the database store.
 *
 * Every one is a no-op when there's no database and no identity, so the app
 * degrades cleanly to browser-only storage rather than erroring.
 *
 * The client never passes an id — it's read from the Clerk session or the
 * guest cookie here, so one learner can't read or write another's row.
 */

export type Identity = {
  /** Clerk user id, or "guest:<uuid>". */
  id: string;
  name: string;
};

/**
 * Who is asking. A Clerk session always wins; a guest cookie is the fallback.
 *
 * The guest id is only trusted as far as its shape — it's a random UUID the
 * browser generated, guarding nothing but that guest's own progress.
 */
export async function currentIdentity(): Promise<Identity | null> {
  const { userId } = await auth();

  if (userId) {
    const user = await currentUser();
    return {
      id: userId,
      name: user?.firstName ?? user?.username ?? user?.fullName ?? "Learner",
    };
  }

  const jar = await cookies();
  const guestId = jar.get(GUEST_ID_COOKIE)?.value;
  if (!isGuestId(guestId)) return null;

  const rawName = jar.get(GUEST_NAME_COOKIE)?.value ?? "";
  const name = sanitiseName(decodeURIComponent(rawName));

  return { id: `guest:${guestId}`, name: name || "Guest" };
}

function rowToProgress(row: typeof userProgress.$inferSelect): Progress {
  return {
    version: PROGRESS_VERSION,
    hearts: row.hearts,
    points: row.points,
    streakCount: row.streakCount,
    lastActiveDate: row.lastActiveDate,
    completedLessons: row.completedLessons ?? [],
    placementLevel: (row.placementLevel as LevelId | null) ?? null,
    placementSeen: row.placementSeen,
    heartsUpdatedAt: row.heartsUpdatedAt.toISOString(),
  };
}

/** The learner's saved progress, or null if there's nothing to read. */
export async function loadServerProgress(): Promise<Progress | null> {
  if (!db) return null;

  const identity = await currentIdentity();
  if (!identity) return null;

  try {
    const [row] = await db
      .select()
      .from(userProgress)
      .where(eq(userProgress.userId, identity.id))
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

  const identity = await currentIdentity();
  if (!identity) return false;

  try {
    const isGuestRow = identity.id.startsWith("guest:");

    const values = {
      userId: identity.id,
      displayName: identity.name,
      // Only guests are findable by name — that's how they get their progress
      // back on a new device. Clerk accounts are found by their session.
      nameKey: isGuestRow ? normaliseAnswer(identity.name) : null,
      hearts: progress.hearts,
      points: progress.points,
      streakCount: progress.streakCount,
      lastActiveDate: progress.lastActiveDate,
      completedLessons: progress.completedLessons,
      placementLevel: progress.placementLevel,
      placementSeen: progress.placementSeen,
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

/** Top learners by points — guests included. Empty without a database. */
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
