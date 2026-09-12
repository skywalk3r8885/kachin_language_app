"use client";

import { useState } from "react";

import { AudioButton } from "@/components/audio-button";
import { cn } from "@/lib/utils";
import type { ResolvedPhrase } from "@/lib/content/phrase";

type Props = {
  question: string;
  /** The three choices, in authoring order. */
  options: ResolvedPhrase[];
  answerToken: string;
  onCorrect: () => void;
  onWrong: () => void;
  locked: boolean;
  /** Highlight the right answer instead of letting them retry. */
  revealed?: boolean;
};

/**
 * Pick which Kachin phrase carries a given English meaning.
 *
 * Every option has its own play button — listening to all three before
 * choosing is the whole point, so the audio sits on the option itself rather
 * than on a single prompt button.
 */
export const MatchMeaning = ({
  question,
  options,
  answerToken,
  onCorrect,
  onWrong,
  locked,
  revealed = false,
}: Props) => {
  const [wrongPicks, setWrongPicks] = useState<string[]>([]);
  const [correctPick, setCorrectPick] = useState<string | null>(null);

  const handlePick = (phrase: ResolvedPhrase) => {
    if (locked || wrongPicks.includes(phrase.token)) return;

    if (phrase.token === answerToken) {
      setCorrectPick(phrase.token);
      onCorrect();
    } else {
      setWrongPicks((current) => [...current, phrase.token]);
      onWrong();
    }
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <h2 className="text-center text-2xl font-bold text-foreground lg:text-3xl">
        {question}
      </h2>

      <p className="text-sm font-medium text-muted-foreground">
        Tap the speaker to hear each one
      </p>

      <div className="grid w-full max-w-[560px] gap-3">
        {options.map((phrase) => {
          const isWrong = wrongPicks.includes(phrase.token);
          const isCorrect =
            correctPick === phrase.token ||
            (revealed && phrase.token === answerToken);

          return (
            <div
              key={phrase.token}
              className={cn(
                "flex items-center gap-3 rounded-2xl border-2 border-b-4 pr-3 transition-colors depth-button",
                !isWrong && !isCorrect && "border-border bg-card",
                isCorrect && "border-correct-dark bg-correct-soft",
                isWrong && "border-wrong-dark bg-wrong-soft opacity-70",
              )}
            >
              <button
                type="button"
                onClick={() => handlePick(phrase)}
                disabled={locked || revealed || isWrong}
                className={cn(
                  "no-select flex-1 px-6 py-4 text-left text-lg font-bold",
                  !isWrong && !isCorrect && "text-foreground",
                  isCorrect && "text-correct-text",
                  isWrong && "text-wrong-text",
                )}
              >
                {phrase.display}
              </button>

              <AudioButton src={phrase.audio} label={`Play ${phrase.display}`} />
            </div>
          );
        })}
      </div>
    </div>
  );
};
