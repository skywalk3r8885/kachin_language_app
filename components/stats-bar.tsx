"use client";

import { Flame } from "lucide-react";

import { HeartIcon, JadeGem } from "@/components/icons";
import { MAX_HEARTS, useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

function formatCountdown(ms: number) {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/** Streak, points and hearts. Shown above every page in the main app. */
export const StatsBar = ({ className }: { className?: string }) => {
  const { progress, loaded, streak, msToNextHeart } = useProgress();

  return (
    <div
      className={cn(
        "flex items-center justify-end gap-x-5 lg:gap-x-7",
        // Avoid a flash of zeroes before saved progress is read.
        !loaded && "invisible",
        className,
      )}
    >
      <div className="flex items-center gap-x-2" title="Day streak">
        <Flame
          className={cn(
            "h-6 w-6",
            streak > 0 ? "fill-orange-400 text-orange-500" : "text-muted-foreground/50",
          )}
        />
        <span className="text-lg font-bold text-orange-500">{streak}</span>
      </div>

      <div className="flex items-center gap-x-2" title="Points">
        <JadeGem className="h-6 w-6" />
        <span className="text-lg font-bold text-brand-text">{progress.points}</span>
      </div>

      <div
        className="flex items-center gap-x-2"
        title={
          progress.hearts >= MAX_HEARTS
            ? "Hearts full"
            : msToNextHeart !== null
              ? `Next heart in ${formatCountdown(msToNextHeart)}`
              : "Hearts"
        }
      >
        <HeartIcon className="h-6 w-6" empty={progress.hearts === 0} />
        <span className="text-lg font-bold text-wrong-text">{progress.hearts}</span>
        {progress.hearts < MAX_HEARTS && msToNextHeart !== null && (
          <span className="hidden text-xs font-semibold text-muted-foreground tabular-nums sm:inline">
            {formatCountdown(msToNextHeart)}
          </span>
        )}
      </div>
    </div>
  );
};
