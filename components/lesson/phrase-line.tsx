"use client";

import { useState } from "react";

import { AudioButton } from "@/components/audio-button";
import { playAudio } from "@/lib/audio";
import { cn } from "@/lib/utils";
import type { ResolvedPhrase, ResolvedUnit } from "@/lib/content/phrase";

/**
 * One tappable unit of a phrase.
 *
 * Hover (or focus) shows the English above it. Pressing it shows the English
 * AND plays just that unit's recording — which is why every unit needs its own
 * mp3, and why the token grammar splits them with "_".
 */
const UnitButton = ({
  unit,
  size,
}: {
  unit: ResolvedUnit;
  size: "md" | "lg";
}) => {
  const [open, setOpen] = useState(false);

  const press = () => {
    setOpen(true);
    void playAudio(unit.audio);
  };

  return (
    <span className="relative inline-block">
      <button
        type="button"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={press}
        aria-label={unit.gloss ? `${unit.display}: ${unit.gloss}` : unit.display}
        className={cn(
          "cursor-pointer rounded-md px-1 underline-offset-[6px] transition-colors hover:bg-info-soft focus-visible:ring-2 focus-visible:ring-info focus-visible:outline-none",
          // Units that share a meaning with another are underlined so the
          // learner can see they belong together.
          unit.linked ? "underline decoration-2" : "decoration-dotted",
          unit.gloss && !unit.linked && "underline decoration-dotted decoration-2",
          size === "lg" ? "text-2xl lg:text-3xl" : "text-xl",
        )}
      >
        {unit.display}
      </button>

      {open && unit.gloss && (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-max max-w-[220px] -translate-x-1/2 rounded-xl border-2 border-info/25 bg-card px-3 py-1.5 text-center text-sm font-medium whitespace-normal text-foreground shadow-lg"
        >
          {unit.gloss}
          <span className="absolute top-full left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1 rotate-45 border-r-2 border-b-2 border-info/25 bg-card" />
        </span>
      )}
    </span>
  );
};

type Props = {
  phrase: ResolvedPhrase;
  size?: "md" | "lg";
  /** Show the full English translation underneath, in smaller text. */
  showEnglish?: boolean;
  className?: string;
};

/**
 * A Kachin word or sentence, with every unit tappable and a speaker button at
 * the end for the whole thing.
 */
export const PhraseLine = ({
  phrase,
  size = "lg",
  showEnglish = false,
  className,
}: Props) => (
  <div className={cn("flex flex-col items-center gap-3", className)}>
    <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-2 font-bold text-foreground">
      {phrase.units.map((unit, index) => (
        <UnitButton key={`${unit.token}-${index}`} unit={unit} size={size} />
      ))}

      {/* Plays the whole phrase, as opposed to a single unit. */}
      <AudioButton
        src={phrase.audio}
        label={`Play ${phrase.display}`}
        className="ml-2"
        size={size === "lg" ? "md" : "sm"}
      />
    </div>

    {showEnglish && (
      <p className="text-center text-sm text-muted-foreground">{phrase.english}</p>
    )}
  </div>
);
