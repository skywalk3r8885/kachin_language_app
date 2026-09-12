"use client";

import { Check, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ChallengeStatus = "idle" | "correct" | "wrong";

type Props = {
  status: ChallengeStatus;
  onContinue: () => void;
  /** Label for the continue button — "Continue" mid-lesson, "Finish" at the end. */
  continueLabel?: string;
  /**
   * Offer a way forward even after a wrong answer. Levels 3 and 4 show the
   * right answer and move on, queuing the question to come round again;
   * Levels 1 and 2 make them keep trying instead.
   */
  allowContinueWhenWrong?: boolean;
};

/**
 * Bottom feedback bar. Green with a Continue button when right; red when
 * wrong — with no way forward in Levels 1-2, because the learner has to get it
 * right before moving on.
 */
export const ChallengeFooter = ({
  status,
  onContinue,
  continueLabel = "Continue",
  allowContinueWhenWrong = false,
}: Props) => {
  if (status === "idle") return null;

  const correct = status === "correct";
  const showContinue = correct || allowContinueWhenWrong;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed inset-x-0 bottom-0 z-20 border-t-2 py-5",
        correct ? "border-correct/30 bg-correct-soft" : "border-wrong/30 bg-wrong-soft",
      )}
    >
      <div className="mx-auto flex max-w-[1000px] flex-col items-center gap-4 px-6 sm:flex-row sm:justify-between">
        <div
          className={cn(
            "flex items-center gap-x-3 text-lg font-bold",
            correct ? "text-correct-text" : "text-wrong-text",
          )}
        >
          <span
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full",
              correct ? "bg-correct text-white" : "bg-wrong text-white",
            )}
          >
            {correct ? <Check className="h-5 w-5" /> : <X className="h-5 w-5" />}
          </span>
          {correct
            ? "Correct!"
            : allowContinueWhenWrong
              ? "Not quite — here's the answer"
              : "Try Again"}
        </div>

        {showContinue && (
          <Button
            size="lg"
            variant={correct ? "correct" : "danger"}
            onClick={onContinue}
            autoFocus
          >
            {correct ? continueLabel : "Continue"}
          </Button>
        )}
      </div>
    </div>
  );
};
