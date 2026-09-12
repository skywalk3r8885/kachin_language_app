"use server";

import { eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { userProgress } from "@/lib/db/schema";
import { normaliseAnswer } from "@/lib/content/compare";
import { sanitiseName } from "@/lib/guest";

/**
 * Claiming a guest name.
 *
 * A guest's name is how they find their progress again — type the same name on
 * a new phone and you pick up where you left off. That also means two people
 * can't quietly share one name, so a name already in use is reported back and
 * the caller decides: continue as that learner, or choose something else.
 *
 * There's no password here. Anyone who types an existing guest name can
 * continue as them. That's the trade for not making children sign up; nothing
 * behind it but a points total.
 */

/** The forgiving form a name is matched on — case, spacing and accents folded. */
function nameKeyFor(name: string): string {
  return normaliseAnswer(name);
}

export type NameCheck =
  | { status: "free" }
  | { status: "taken"; ownerId: string; displayName: string; points: number }
  | { status: "invalid" }
  | { status: "unavailable" };

/**
 * Is this name already in use, and by whom?
 *
 * "unavailable" means there's no database to ask — the caller should let them
 * through rather than block on infrastructure.
 */
export async function checkGuestName(rawName: string): Promise<NameCheck> {
  const name = sanitiseName(rawName);
  if (!name) return { status: "invalid" };
  if (!db) return { status: "unavailable" };

  try {
    const [row] = await db
      .select({
        userId: userProgress.userId,
        displayName: userProgress.displayName,
        points: userProgress.points,
      })
      .from(userProgress)
      .where(eq(userProgress.nameKey, nameKeyFor(name)))
      .limit(1);

    if (!row) return { status: "free" };

    return {
      status: "taken",
      ownerId: row.userId,
      displayName: row.displayName ?? name,
      points: row.points,
    };
  } catch {
    return { status: "unavailable" };
  }
}
