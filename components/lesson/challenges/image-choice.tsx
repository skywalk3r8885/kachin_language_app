"use client";

import Image from "next/image";
import { useState } from "react";

import { playAudio } from "@/lib/audio";
import { cn } from "@/lib/utils";
import type { ResolvedPhrase } from "@/lib/content/phrase";

type Props = {
  question: string;
  /** Every option. One is picked at random to be the answer. */
  pool: ResolvedPhrase[];
  onCorrect: () => void;
  onWrong: () => void;
  locked: boolean;
};

/**
 * Match a picture to its Kachin word.
 *
 * The answer is drawn at random from the pool each time the question is
 * shown, so retaking a lesson tests a different word from the same set.
 */
export const ImageChoice = ({ question, pool, onCorrect, onWrong, locked }: Props) => {
  // Lazy initialiser: runs once, on the client. The lesson runner doesn't
  // render challenges until progress has loaded, so this never runs on the
  // server and can't cause a hydration mismatch.
  const [answer] = useState(() => pool[Math.floor(Math.random() * pool.length)]);
  const [wrongPicks, setWrongPicks] = useState<string[]>([]);
  const [correctPick, setCorrectPick] = useState<string | null>(null);

  const handlePick = (phrase: ResolvedPhrase) => {
    if (locked || wrongPicks.includes(phrase.token)) return;

    if (phrase.token === answer.token) {
      setCorrectPick(phrase.token);
      // Hearing the word right after matching it is the point of the drill.
      void playAudio(answer.audio);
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

      {answer.image && (
        <div className="relative h-[180px] w-[180px] lg:h-[240px] lg:w-[240px]">
          <Image src={answer.image} alt="" fill className="rounded-2xl object-contain" />
        </div>
      )}

      <div className="grid w-full max-w-[520px] gap-3">
        {pool.map((phrase) => {
          const isWrong = wrongPicks.includes(phrase.token);
          const isCorrect = correctPick === phrase.token;

          return (
            <button
              key={phrase.token}
              type="button"
              onClick={() => handlePick(phrase)}
              disabled={locked || isWrong}
              className={cn(
                "no-select rounded-2xl border-2 border-b-4 px-6 py-4 text-lg font-bold transition-colors depth-button",
                !isWrong &&
                  !isCorrect &&
                  "border-border bg-card text-foreground hover:bg-muted active:border-b-2",
                isCorrect && "border-correct-dark bg-correct-soft text-correct-text",
                isWrong && "border-wrong-dark bg-wrong-soft text-wrong-text opacity-70",
              )}
            >
              {phrase.display}
            </button>
          );
        })}
      </div>
    </div>
  );
};
