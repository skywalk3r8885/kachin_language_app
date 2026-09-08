"use client";

import Image from "next/image";
import { useState } from "react";

import { AudioButton } from "@/components/audio-button";
import { cn } from "@/lib/utils";
import type { ResolvedPhrase } from "@/lib/content/phrase";

type Props = {
  /** Display-form sentence containing "...." where the word is missing. */
  sentence: string;
  options: string[];
  /** Every option that counts as correct — sometimes more than one. */
  answers: string[];
  /** Optional phrase for a picture and a "play the sentence" button. */
  target?: ResolvedPhrase;
  onCorrect: () => void;
  onWrong: () => void;
  locked: boolean;
};

const BLANK = "....";

export const FillBlank = ({
  sentence,
  options,
  answers,
  target,
  onCorrect,
  onWrong,
  locked,
}: Props) => {
  const [wrongPicks, setWrongPicks] = useState<string[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);

  const [before, after = ""] = sentence.split(BLANK);

  const handlePick = (option: string) => {
    if (locked || chosen || wrongPicks.includes(option)) return;

    if (answers.some((answer) => answer.toLowerCase() === option.toLowerCase())) {
      setChosen(option);
      onCorrect();
    } else {
      setWrongPicks((current) => [...current, option]);
      onWrong();
    }
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <h2 className="text-center text-2xl font-bold text-foreground lg:text-3xl">
        Complete the sentence
      </h2>

      {target?.image && (
        <div className="relative h-[150px] w-[150px] lg:h-[190px] lg:w-[190px]">
          <Image src={target.image} alt="" fill className="rounded-2xl object-contain" />
        </div>
      )}

      <div className="flex flex-wrap items-end justify-center gap-x-2 gap-y-3 text-2xl font-bold text-foreground lg:text-3xl">
        <span>{before.trim()}</span>

        <span
          className={cn(
            "inline-block min-w-[130px] border-b-4 pb-1 text-center transition-colors",
            chosen ? "border-correct text-correct-text" : "border-muted-foreground/60 text-transparent",
          )}
        >
          {chosen ?? BLANK}
        </span>

        {after.trim() && <span>{after.trim()}</span>}

        {target && (
          <AudioButton
            src={target.audio}
            label={`Play ${target.display}`}
            className="ml-2"
          />
        )}
      </div>

      <div className="grid w-full max-w-[520px] gap-3 sm:grid-cols-3">
        {options.map((option) => {
          const isWrong = wrongPicks.includes(option);
          const isCorrect = chosen === option;

          return (
            <button
              key={option}
              type="button"
              onClick={() => handlePick(option)}
              disabled={locked || Boolean(chosen) || isWrong}
              className={cn(
                "no-select rounded-2xl border-2 border-b-4 px-4 py-4 text-lg font-bold transition-colors depth-button",
                !isWrong &&
                  !isCorrect &&
                  "border-border bg-card text-foreground hover:bg-muted active:border-b-2",
                isCorrect && "border-correct-dark bg-correct-soft text-correct-text",
                isWrong && "border-wrong-dark bg-wrong-soft text-wrong-text opacity-70",
              )}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
};
