"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  PLACEMENT_FIRST_STEP,
  getLevel,
  getPlacementStep,
} from "@/lib/content/lessons";
import { playTapSound } from "@/lib/audio";
import { useProgress } from "@/lib/progress";
import type { LevelId } from "@/lib/content/types";

export default function PlacementPage() {
  const { chooseLevel, skipPlacement } = useProgress();
  const [stepId, setStepId] = useState(PLACEMENT_FIRST_STEP);
  const [result, setResult] = useState<LevelId | null>(null);

  const step = getPlacementStep(stepId);

  const answer = (branch: { next: string } | { level: LevelId }) => {
    playTapSound();
    if ("next" in branch) {
      setStepId(branch.next);
      return;
    }
    chooseLevel(branch.level);
    setResult(branch.level);
  };

  if (result !== null) {
    const level = getLevel(result);
    const available = level?.published ?? false;

    return (
      <div className="mx-auto flex max-w-[560px] flex-col items-center gap-6 py-10 text-center">
        <h1 className="text-3xl font-bold text-brand-text">
          {available ? `Start at Level ${result}` : `Level ${result} isn't ready yet`}
        </h1>

        <p className="text-lg text-muted-foreground">
          {available
            ? level?.subtitle
            : "You're further along than the lessons we've published so far. Check out Level 1 and Level 2, or head to Vocabulary to learn words and sentences."}
        </p>

        <div className="flex w-full flex-col gap-3">
          <Button size="lg" variant="primary" asChild>
            <Link href="/learn">Go to lessons</Link>
          </Button>
          <Button size="lg" variant="primaryOutline" asChild>
            <Link href="/vocabulary">Browse vocabulary</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!step) {
    // Only reachable if a step id in lib/content/lessons.ts points nowhere.
    return (
      <div className="mx-auto flex max-w-[560px] flex-col items-center gap-6 py-10 text-center">
        <h1 className="text-2xl font-bold text-foreground">
          Something went wrong with the quiz
        </h1>
        <Button variant="primary" asChild>
          <Link href="/learn">Back to Learn</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-[560px] flex-col items-center gap-8 py-10 text-center">
      <p className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
        Quick check
      </p>

      <h1 className="text-2xl font-bold text-foreground lg:text-3xl">
        {step.question}
      </h1>

      {step.detail && (
        <p className="rounded-2xl border-2 border-brand/20 bg-brand-soft px-6 py-4 text-2xl font-bold text-brand-text">
          {step.detail}
        </p>
      )}

      <div className="flex w-full flex-col gap-3">
        <Button size="lg" variant="primary" onClick={() => answer(step.onYes)}>
          Yes
        </Button>
        <Button size="lg" variant="primaryOutline" onClick={() => answer(step.onNo)}>
          No
        </Button>
      </div>

      {/* Skipping still counts as taking it, so nobody is sent back here. */}
      <Link
        href="/learn"
        onClick={skipPlacement}
        className="text-sm font-semibold text-muted-foreground underline"
      >
        Skip this
      </Link>
    </div>
  );
}
