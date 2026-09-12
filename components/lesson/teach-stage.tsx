"use client";

import Image from "next/image";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { PhraseLine } from "@/components/lesson/phrase-line";
import type { ResolvedPhrase } from "@/lib/content/phrase";

type Props = {
  title: string;
  description: string;
  phrases: ResolvedPhrase[];
  /** Cards per page — 3 for Level 1 words, 1 for Level 2 sentences. */
  pageSize: number;
  onDone: () => void;
};

/**
 * The learning half of a lesson, a page at a time.
 *
 * Each card shows the picture, the English, and the Kachin as a PhraseLine —
 * so every word can be tapped for its own sound and meaning, and the button at
 * the end plays the whole thing.
 */
export const TeachStage = ({
  title,
  description,
  phrases,
  pageSize,
  onDone,
}: Props) => {
  const [page, setPage] = useState(0);

  const pageCount = Math.max(1, Math.ceil(phrases.length / pageSize));
  // Clamped so a burst of taps can't run the index past the last page.
  const safePage = Math.min(Math.max(page, 0), pageCount - 1);
  const visible = phrases.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const isLastPage = safePage >= pageCount - 1;

  return (
    <div className="flex flex-col items-center gap-6 pb-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">{title}</h1>
        <p className="max-w-[520px] text-muted-foreground">{description}</p>
        <p className="text-sm font-semibold text-muted-foreground">
          Page {safePage + 1} of {pageCount}
        </p>
      </div>

      <p className="text-center text-sm font-medium text-muted-foreground">
        Tap any word to hear it and see what it means
      </p>

      <div className="flex w-full max-w-[520px] flex-col gap-4">
        {visible.map((phrase) => {
          // The longest sentence on the card decides the size for all of them.
          const longest = Math.max(
            ...[phrase, ...phrase.extra].map((s) => s.units.length),
          );
          const cardSize = longest > 3 ? "md" : "lg";

          return (
          <div
            key={phrase.token}
            className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card depth-card p-5"
          >
            {phrase.image && (
              <div className="relative h-[150px] w-[150px]">
                <Image
                  src={phrase.image}
                  alt={phrase.english}
                  fill
                  className="rounded-xl object-contain"
                />
              </div>
            )}

            <p className="text-center text-sm font-semibold tracking-wide text-muted-foreground uppercase">
              {phrase.english}
            </p>

            {/* The main sentence, then any further sentences taught with it —
                each keeps its own play button because each is its own file. */}
            {/* One size for the whole card: sizing each sentence by its own
                length made a short follow-up sentence tower over the first. */}
            <div className="flex flex-col items-center gap-3">
              {[phrase, ...phrase.extra].map((sentence, index) => (
                <PhraseLine
                  key={`${sentence.token}-${index}`}
                  phrase={sentence}
                  size={cardSize}
                />
              ))}
            </div>
          </div>
          );
        })}
      </div>

      <div className="flex w-full max-w-[520px] gap-3">
        {safePage > 0 && (
          <Button
            size="lg"
            variant="primaryOutline"
            onClick={() => setPage(safePage - 1)}
            className="flex-1"
          >
            Back
          </Button>
        )}

        {/* Absolute page numbers, not increments — two taps landing in the
            same render then set the same page rather than skipping one. */}
        <Button
          size="lg"
          variant="primary"
          onClick={() => (isLastPage ? onDone() : setPage(safePage + 1))}
          className="flex-1"
        >
          {isLastPage ? "Start questions" : "Next"}
        </Button>
      </div>
    </div>
  );
};
