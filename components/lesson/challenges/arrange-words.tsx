"use client";

import { useState } from "react";

import { TileArranger } from "@/components/lesson/tile-arranger";

type Props = {
  words: string[];
  /** Every accepted ordering — some sentences are right more than one way. */
  answers: string[][];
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
  onCorrect,
  onWrong,
  locked,
}: Props) => {
  const [marking, setMarking] = useState<"none" | "correct" | "wrong">("none");
  const [solution, setSolution] = useState<string[] | null>(null);

  const handleFull = (order: string[]) => {
    const isCorrect = answers.some(
      (answer) =>
        answer.length === order.length &&
        answer.every((word, index) => word.toLowerCase() === order[index].toLowerCase()),
    );

    setMarking(isCorrect ? "correct" : "wrong");
    if (isCorrect) {
      setSolution(order);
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
        <p className="text-xl font-bold text-correct-text">{toSentence(solution)}</p>
      )}
    </div>
  );
};
