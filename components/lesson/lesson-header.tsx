"use client";

import { X } from "lucide-react";

import { HeartIcon } from "@/components/icons";
import { MAX_HEARTS } from "@/lib/progress";
import { cn } from "@/lib/utils";

type Props = {
  hearts: number;
  /** 0 to 1. */
  progress: number;
  onExit: () => void;
};

export const LessonHeader = ({ hearts, progress, onExit }: Props) => (
  <header className="sticky top-0 z-20 bg-page/95 pt-4 pb-3 backdrop-blur">
    <div className="mx-auto flex max-w-[1000px] items-center gap-x-4 px-4 lg:px-6">
      <button
        type="button"
        onClick={onExit}
        aria-label="Exit lesson"
        className="shrink-0 rounded-full p-1 text-muted-foreground transition hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
      >
        <X className="h-7 w-7" />
      </button>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-label="Lesson progress"
        className="h-4 flex-1 overflow-hidden rounded-full bg-muted depth-inset"
      >
        <div
          className="h-full rounded-full bg-correct transition-[width] duration-300 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
        />
      </div>

      <div className="flex shrink-0 items-center gap-x-1" aria-label={`${hearts} hearts left`}>
        {Array.from({ length: MAX_HEARTS }).map((_, index) => (
          <HeartIcon
            key={index}
            empty={index >= hearts}
            className={cn("h-6 w-6", index >= hearts && "opacity-60")}
          />
        ))}
      </div>
    </div>
  </header>
);
