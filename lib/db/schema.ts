import { integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

/**
 * One row per signed-in learner, keyed by their Clerk user id.
 *
 * The columns deliberately mirror the `Progress` type in
 * lib/progress/types.ts — the rules in lib/progress/rules.ts stay the single
 * source of truth for how these values change, whether they came from the
 * browser or the database.
 *
 * Guests have no Clerk id, so they stay on localStorage and never appear here.
 */
export const userProgress = pgTable("user_progress", {
  /** Clerk user id. */
  userId: text("user_id").primaryKey(),

  /** Cached for the leaderboard, so it doesn't need a Clerk lookup per row. */
  displayName: text("display_name"),

  hearts: integer("hearts").notNull().default(5),
  points: integer("points").notNull().default(0),
  streakCount: integer("streak_count").notNull().default(0),

  /** Local calendar date, "YYYY-MM-DD". */
  lastActiveDate: text("last_active_date"),

  completedLessons: jsonb("completed_lessons")
    .$type<string[]>()
    .notNull()
    .default([]),

  placementLevel: integer("placement_level"),

  heartsUpdatedAt: timestamp("hearts_updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),

  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type UserProgressRow = typeof userProgress.$inferSelect;
