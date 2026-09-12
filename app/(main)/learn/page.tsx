"use client";

import Link from "next/link";
import { Check, Lock, Sparkles } from "lucide-react";

import { RestoreScroll } from "@/components/restore-scroll";
import { Button } from "@/components/ui/button";
import { LEVELS } from "@/lib/content/lessons";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

export default function LearnPage() {
  const { progress, loaded } = useProgress();

  return (
    <div className="flex flex-col gap-8">
      {/* Come back from a lesson where you left off, not at the top. */}
      <RestoreScroll storageKey="learn" />

      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-foreground">Learn</h1>
        <p className="text-muted-foreground">
          Pick a level and start a lesson. Not sure where to begin? Take the
          quick check first.
        </p>
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border-2 border-b-4 border-brand/30 bg-brand-soft p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-x-3">
          <Sparkles className="mt-0.5 h-6 w-6 shrink-0 text-brand-text" />
          <div>
            <h2 className="text-lg font-bold text-brand-text">
              How much Kachin do you know?
            </h2>
            <p className="text-sm text-brand-text/80">
              {loaded && progress.placementLevel
                ? `We suggested Level ${progress.placementLevel}. Take it again any time.`
                : "Answer two quick questions and we'll point you at the right level."}
            </p>
          </div>
        </div>

        <Button variant="primary" asChild className="shrink-0">
          <Link href="/placement">
            {loaded && progress.placementLevel ? "Retake" : "Start"}
          </Link>
        </Button>
      </div>

      <div className="flex flex-col gap-5">
        {LEVELS.map((level) => {
          const suggested = loaded && progress.placementLevel === level.id;

          return (
            <section
              key={level.id}
              className={cn(
                "rounded-2xl border-2 border-b-4 p-6",
                level.published
                  ? "border-border bg-card"
                  : "border-border bg-muted",
              )}
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h2 className="text-xl font-bold text-foreground">{level.title}</h2>

                {suggested && (
                  <span className="rounded-full bg-reward px-2.5 py-1 text-xs font-bold tracking-wide text-reward-foreground uppercase">
                    Suggested for you
                  </span>
                )}

                {!level.published && (
                  <span className="flex items-center gap-x-1 rounded-full bg-muted px-2.5 py-1 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    <Lock className="h-3 w-3" />
                    Coming soon
                  </span>
                )}
              </div>

              <p className="mt-1 mb-4 text-muted-foreground">{level.subtitle}</p>

              {level.published ? (
                <div className="flex flex-col gap-3">
                  {level.lessons.map((lesson) => {
                    const done =
                      loaded && progress.completedLessons.includes(lesson.id);

                    return (
                      <div
                        key={lesson.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border-2 border-border p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-start gap-x-3">
                          <span
                            className={cn(
                              "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                              done
                                ? "bg-correct text-white"
                                : "bg-muted text-muted-foreground",
                            )}
                          >
                            {done ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <span className="text-xs font-bold">
                                {lesson.challenges.length}
                              </span>
                            )}
                          </span>
                          <div>
                            <h3 className="font-bold text-foreground">
                              {lesson.title}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {lesson.description}
                            </p>
                          </div>
                        </div>

                        <Button
                          variant={done ? "primaryOutline" : "primary"}
                          asChild
                          className="shrink-0"
                        >
                          <Link href={`/lesson/${lesson.id}`}>
                            {done ? "Practice" : "Start"}
                          </Link>
                        </Button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  This level isn&apos;t open yet. Try Level 1, or head to{" "}
                  <Link href="/vocabulary" className="font-bold text-info-text underline">
                    Vocabulary
                  </Link>{" "}
                  to learn words and sentences.
                </p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
