import { Flame } from "lucide-react";

import { JadeGem } from "@/components/icons";
import { currentIdentity, fetchLeaderboard } from "@/lib/progress/actions";
import { cn } from "@/lib/utils";

/**
 * Ranking across everyone with an account.
 *
 * A Server Component so it reads the database directly at request time —
 * no loading spinner, no client-side fetch. Guests aren't in the database, so
 * they see an invitation to sign in instead of an empty board.
 */
export async function Leaderboard() {
  // Works for guests too — their identity is a cookie, not a Clerk session.
  const identity = await currentIdentity();
  const entries = await fetchLeaderboard(10);

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-bold text-foreground">Leaderboard</h2>

      <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card depth-card p-5">
        {entries.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {identity
              ? "No scores yet — finish a lesson to be the first on the board."
              : "Start learning to have your points counted and see how you compare with other learners."}
          </p>
        )}

        {entries.map((entry, index) => {
          const isYou = entry.userId === identity?.id;

          return (
            <div
              key={entry.userId}
              className={cn(
                "flex items-center gap-4 rounded-xl p-4",
                isYou ? "bg-brand-soft" : "bg-muted",
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold",
                  index === 0
                    ? "bg-reward text-reward-foreground"
                    : "bg-brand text-brand-foreground",
                )}
              >
                {index + 1}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-foreground">
                  {entry.displayName}
                  {isYou && (
                    <span className="ml-2 text-sm font-semibold text-brand-text">
                      you
                    </span>
                  )}
                </p>
                <p className="text-sm text-muted-foreground">
                  {entry.points} points
                </p>
              </div>

              {entry.streakCount > 0 && (
                <span className="flex items-center gap-x-1 text-sm font-bold text-orange-500">
                  <Flame className="h-4 w-4 fill-orange-400" />
                  {entry.streakCount}
                </span>
              )}

              <JadeGem className="h-6 w-6 shrink-0" />
            </div>
          );
        })}
      </div>
    </section>
  );
}
