"use client";

import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";

import { playAudio } from "@/lib/audio";
import { cn } from "@/lib/utils";
import type { ResolvedPhrase } from "@/lib/content/phrase";

type Props = {
  question: string;
  pool: ResolvedPhrase[];
  onCorrect: () => void;
  onWrong: () => void;
  locked: boolean;
};

/**
 * Hear a word, pick which one it was.
 *
 * Like ImageChoice, the answer is drawn at random from the pool, so the same
 * question tests a different word on a retake.
 */
export const ListenChoice = ({ question, pool, onCorrect, onWrong, locked }: Props) => {
  const [answer] = useState(() => pool[Math.floor(Math.random() * pool.length)]);
  const [wrongPicks, setWrongPicks] = useState<string[]>([]);
  const [correctPick, setCorrectPick] = useState<string | null>(null);
  const [pressed, setPressed] = useState(false);

  // Play it once on arrival so the learner isn't staring at a silent screen.
  // Browsers may block this without a prior gesture; the big button is always
  // there as the fallback.
  useEffect(() => {
    void playAudio(answer.audio);
  }, [answer.audio]);

  const replay = () => {
    setPressed(true);
    void playAudio(answer.audio);
    window.setTimeout(() => setPressed(false), 180);
  };

  const handlePick = (phrase: ResolvedPhrase) => {
    if (locked || wrongPicks.includes(phrase.token)) return;

    if (phrase.token === answer.token) {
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

      <button
        type="button"
        onClick={replay}
        aria-label="Play the word again"
        className={cn(
          "flex h-32 w-32 items-center justify-center rounded-3xl border-2 border-b-4 border-info-dark bg-info text-white transition hover:bg-info/90 focus-visible:ring-2 focus-visible:ring-info focus-visible:outline-none",
          pressed && "scale-95",
        )}
      >
        <Volume2 className="h-14 w-14" />
      </button>

      <p className="text-sm font-medium text-muted-foreground">Tap to play again</p>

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
