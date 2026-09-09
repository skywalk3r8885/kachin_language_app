import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/**
 * One row per learner.
 *
 * The columns deliberately mirror the `Progress` type in
 * lib/progress/types.ts — the rules in lib/progress/rules.ts stay the single
 * source of truth for how these values change, whether they came from the
 * browser or the database.
 *
 * Guests are in here too, keyed "guest:<uuid>", so they appear on the
 * leaderboard under the name they chose.
 */
export const userProgress = pgTable("user_progress", {
  /** Clerk user id, or "guest:<uuid>" for someone who skipped signing in. */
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

  /** True once they've been through the placement test, even if they skipped. */
  placementSeen: boolean("placement_seen").notNull().default(false),

  heartsUpdatedAt: timestamp("hearts_updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),

  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type UserProgressRow = typeof userProgress.$inferSelect;
