"use client";

import { useEffect, useState } from "react";

import { AudioButton } from "@/components/audio-button";
import { TileArranger } from "@/components/lesson/tile-arranger";
import { playAudio, stopAudio } from "@/lib/audio";
import { normaliseAnswer } from "@/lib/content/compare";
import type { ResolvedPhrase } from "@/lib/content/phrase";

type Props = {
  words: string[];
  /** Every accepted ordering — some sentences are right more than one way. */
  answers: string[][];
  /** The finished sentence, when there's a recording for it. */
  target?: ResolvedPhrase;
  /** Translation to show on success when there's no recording to point at. */
  english?: string;
  onCorrect: () => void;
  onWrong: () => void;
  locked: boolean;
};

/** Capitalise the first word, the way the sentence is actually written. */
function toSentence(words: string[]) {
  const joined = words.join(" ");
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}

export const ArrangeWords = ({
  words,
  answers,
  target,
  english,
  onCorrect,
  onWrong,
  locked,
}: Props) => {
  const [marking, setMarking] = useState<"none" | "correct" | "wrong">("none");
  const [solution, setSolution] = useState<string[] | null>(null);

  const translation = english ?? target?.english;

  useEffect(() => stopAudio, []);

  const handleFull = (order: string[]) => {
    const isCorrect = answers.some(
      (answer) =>
        answer.length === order.length &&
        answer.every(
          (word, index) => normaliseAnswer(word) === normaliseAnswer(order[index]),
        ),
    );

    setMarking(isCorrect ? "correct" : "wrong");
    if (isCorrect) {
      setSolution(order);
      if (target) void playAudio(target.audio);
      onCorrect();
    } else {
      onWrong();
    }
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <h2 className="text-center text-2xl font-bold text-foreground lg:text-3xl">
        Please rearrange the following words into a complete Kachin sentence.
      </h2>

      <TileArranger
        items={words}
        onFull={handleFull}
        marking={marking}
        disabled={locked}
        placeholder="Tap or drag the words here, in order"
      />

      {marking === "correct" && solution && (
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-3">
            <p className="text-xl font-bold text-correct-text">
              {target?.display ?? toSentence(solution)}
            </p>
            {target && (
              <AudioButton
                src={target.audio}
                label={`Play ${target.display}`}
              />
            )}
          </div>
          {translation && (
            <p className="text-center text-muted-foreground">{translation}</p>
          )}
        </div>
      )}
    </div>
  );
};
