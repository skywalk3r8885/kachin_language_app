"use client";

import { Check, Flame, Trophy } from "lucide-react";

import { HeartIcon, JadeGem } from "@/components/icons";
import { QUESTS } from "@/lib/content/quests";
import { allLessonIds } from "@/lib/content/lessons";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

export function AchievementsStats() {
  const { progress, loaded, streak } = useProgress();

  const totalLessons = allLessonIds().length;
  const completed = progress.completedLessons.filter((id) =>
    allLessonIds().includes(id),
  ).length;
  const completionPercent =
    totalLessons === 0 ? 0 : Math.round((completed / totalLessons) * 100);

  if (!loaded) {
    return <p className="text-muted-foreground">Loading your progress…</p>;
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-foreground">Achievements</h1>
        <p className="text-muted-foreground">
          Your streak, your points, and how far through the lessons you are.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Day streak"
          value={streak}
          icon={
            <Flame
              className={cn(
                "h-7 w-7",
                streak > 0 ? "fill-orange-400 text-orange-500" : "text-muted-foreground/50",
              )}
            />
          }
        />
        <StatCard
          label="Total points"
          value={progress.points}
          icon={<JadeGem className="h-7 w-7" />}
        />
        <StatCard
          label="Hearts"
          value={progress.hearts}
          icon={<HeartIcon className="h-7 w-7" empty={progress.hearts === 0} />}
        />
        <StatCard
          label="Lessons done"
          value={`${completed}/${totalLessons}`}
          icon={<Trophy className="h-7 w-7 text-reward" />}
        />
      </div>

      {/* Overall completion */}
      <section className="rounded-2xl border border-border bg-card depth-card p-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground">Course progress</h2>
          <span className="font-bold text-brand-text">{completionPercent}%</span>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={completionPercent}
          className="h-4 overflow-hidden rounded-full bg-muted depth-inset"
        >
          <div
            className="h-full rounded-full bg-brand transition-[width] duration-500"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          {completed} of {totalLessons} published{" "}
          {totalLessons === 1 ? "lesson" : "lessons"} complete. More levels are on
          the way.
        </p>
      </section>

      {/* Quests */}
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold text-foreground">Quests</h2>

        <div className="flex flex-col gap-3">
          {QUESTS.map((quest) => {
            const { value, target } = quest.measure(progress);
            const percent = Math.round((value / target) * 100);
            const done = value >= target;

            return (
              <div
                key={quest.id}
                className={cn(
                  "flex items-center gap-4 rounded-2xl border-2 p-4",
                  done ? "border-correct/40 bg-correct-soft" : "border-border bg-card",
                )}
              >
                <span className="text-3xl leading-9" aria-hidden="true">
                  {quest.icon}
                </span>

                <div className="flex-1">
                  <div className="flex items-center gap-x-2">
                    <h3 className="font-bold text-foreground">{quest.title}</h3>
                    {done && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-correct text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <p className="mb-2 text-sm text-muted-foreground">
                    {quest.description}
                  </p>

                  <div className="h-2.5 overflow-hidden rounded-full bg-muted depth-inset">
                    <div
                      className={cn(
                        "h-full rounded-full transition-[width] duration-500",
                        done ? "bg-correct" : "bg-reward",
                      )}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                <span className="shrink-0 text-sm font-bold text-muted-foreground tabular-nums">
                  {value}/{target}
                </span>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card depth-card p-5">
      {icon}
      <div>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
      </div>
    </div>
  );
}
