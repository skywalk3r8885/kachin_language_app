"use server";

import { and, eq, isNotNull, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { lessonEvents, userProgress } from "@/lib/db/schema";

import { currentIdentity } from "./actions";

/**
 * Lesson attempt tracking.
 *
 * One row per attempt: written when a lesson opens, filled in when it's
 * finished. An abandoned lesson leaves a row with no completedAt, which is the
 * only way a completion *rate* can mean anything.
 *
 * Every call is a no-op without a database or an identity — tracking must
 * never be the reason a lesson fails to start.
 */

export async function recordLessonStart(
  eventId: string,
  lessonId: string,
  levelId: number,
): Promise<void> {
  if (!db) return;

  const identity = await currentIdentity();
  if (!identity) return;

  try {
    await db
      .insert(lessonEvents)
      .values({ id: eventId, userId: identity.id, lessonId, levelId })
      .onConflictDoNothing();
  } catch {
    // Never let analytics break a lesson.
  }
}

export async function recordLessonComplete(
  eventId: string,
  durationMs: number,
): Promise<void> {
  if (!db) return;

  const identity = await currentIdentity();
  if (!identity) return;

  try {
    await db
      .update(lessonEvents)
      .set({ completedAt: new Date(), durationMs })
      // Scoped to the caller so one learner can't close another's attempt.
      .where(
        and(eq(lessonEvents.id, eventId), eq(lessonEvents.userId, identity.id)),
      );
  } catch {
    // Never let analytics break a lesson.
  }
}

export type Metrics = {
  learners: number;
  started: number;
  completed: number;
  /** Completed / started, as a percentage. */
  completionRate: number | null;
  /** Median is steadier than a mean when a few attempts are left open. */
  averageMinutes: number | null;
  /** Of learners first seen at least 7 days ago, how many came back after 7. */
  retention7: number | null;
  retention30: number | null;
};

/** Everything the metrics page shows, in one round trip. */
export async function fetchMetrics(): Promise<Metrics | null> {
  if (!db) return null;

  try {
    const [events] = await db
      .select({
        started: sql<number>`count(*)::int`,
        completed: sql<number>`count(${lessonEvents.completedAt})::int`,
        avgMs: sql<number | null>`avg(${lessonEvents.durationMs})::int`,
      })
      .from(lessonEvents);

    const [learners] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(userProgress);

    /**
     * Retention: of the learners whose first visit was at least N days ago,
     * how many were still active N or more days after that first visit.
     * Anyone newer than N days can't have answered the question yet, so
     * they're excluded rather than counted as a loss.
     */
    const retention = async (days: number) => {
      const [row] = await db!
        .select({
          eligible: sql<number>`count(*)::int`,
          // The ::int casts are load-bearing: a bare parameter reaches
          // Postgres as "unknown", and both `date + unknown` and
          // make_interval's argument are ambiguous without them.
          retained: sql<number>`count(*) filter (
            where ${userProgress.lastActiveDate}::date
                  >= (${userProgress.createdAt}::date + ${days}::int)
          )::int`,
        })
        .from(userProgress)
        .where(
          and(
            isNotNull(userProgress.lastActiveDate),
            sql`${userProgress.createdAt} <= now() - make_interval(days => ${days}::int)`,
          ),
        );

      if (!row || row.eligible === 0) return null;
      return Math.round((row.retained / row.eligible) * 100);
    };

    const started = events?.started ?? 0;
    const completed = events?.completed ?? 0;

    return {
      learners: learners?.total ?? 0,
      started,
      completed,
      completionRate: started > 0 ? Math.round((completed / started) * 100) : null,
      averageMinutes:
        events?.avgMs != null
          ? Math.round((events.avgMs / 60000) * 10) / 10
          : null,
      retention7: await retention(7),
      retention30: await retention(30),
    };
  } catch (error) {
    // Logged rather than swallowed: the page can only say "no numbers yet",
    // which looks identical to having no database at all.
    console.error("fetchMetrics failed", error);
    return null;
  }
}
