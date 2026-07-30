import { AchievementsStats } from "./stats";
import { Leaderboard } from "./leaderboard";

export const metadata = {
  title: "Achievements — Kachin Language App",
};

/**
 * Server Component so the leaderboard can read the database directly.
 * The stats above it stay client-side, since they come from the learner's own
 * progress which updates live as they play.
 */
export default function AchievementsPage() {
  return (
    <div className="flex flex-col gap-8">
      <AchievementsStats />
      <Leaderboard />
    </div>
  );
}
