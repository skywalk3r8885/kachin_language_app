"use client";

import { useEffect, useState } from "react";

import { AudioButton } from "@/components/audio-button";
import { Button } from "@/components/ui/button";
import { TileArranger } from "@/components/lesson/tile-arranger";
import { playAudio, stopAudio } from "@/lib/audio";
import { normaliseAnswer } from "@/lib/content/compare";
import { unitToDisplay } from "@/lib/content/phrase";
import type { ResolvedPhrase } from "@/lib/content/phrase";

type Props = {
  /** The correct sentence — supplies the answer, the audio and the reveal. */
  target: ResolvedPhrase;
  /** Every word offered, including distractors that shouldn't be used. */
  words: string[];
  onCorrect: () => void;
  onWrong: () => void;
  locked: boolean;
  /** Show the answer instead of letting them retry. */
  revealed?: boolean;
};

export const BuildSentence = ({
  target,
  words,
  onCorrect,
  onWrong,
  locked,
  revealed = false,
}: Props) => {
  const [order, setOrder] = useState<string[]>([]);
  const [marking, setMarking] = useState<"none" | "correct" | "wrong">("none");

  const expected = target.units.map((unit) => unit.display);

  /**
   * Tiles show the display form. Words that appear in the answer borrow the
   * target's spelling, so accented letters survive — the bank is authored in
   * plain filename tokens.
   */
  const [tiles] = useState(() => {
    const spelling = new Map(
      target.units.map((unit) => [unit.token, unit.display]),
    );
    return words.map((word) => spelling.get(word) ?? unitToDisplay(word));
  });

  const finished = marking === "correct" || revealed;

  // Don't let this sentence keep playing over the next question.
  useEffect(() => stopAudio, []);

  const check = () => {
    if (locked || finished || order.length === 0) return;

    const isCorrect =
      order.length === expected.length &&
      order.every((word, index) => normaliseAnswer(word) === normaliseAnswer(expected[index]));

    setMarking(isCorrect ? "correct" : "wrong");
    if (isCorrect) {
      void playAudio(target.audio);
      onCorrect();
    } else {
      onWrong();
    }
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <h2 className="text-center text-2xl font-bold text-foreground lg:text-3xl">
        Please build a meaningful sentence using the given words.
      </h2>

      <p className="text-sm font-medium text-muted-foreground">
        You won&apos;t need every word
      </p>

      <TileArranger
        items={tiles}
        onOrderChange={(next) => {
          setOrder(next);
          // Clear the red as soon as they start changing things again.
          setMarking((current) => (current === "wrong" ? "none" : current));
        }}
        marking={revealed ? "none" : marking}
        alwaysMark
        disabled={locked || finished}
        placeholder="Tap or drag the words here, in order"
      />

      {finished ? (
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-3">
            <p className="text-xl font-bold text-correct-text">{target.display}</p>
            <AudioButton src={target.audio} label={`Play ${target.display}`} />
          </div>
          <p className="text-center text-muted-foreground">{target.english}</p>
        </div>
      ) : (
        <Button
          size="lg"
          variant="primary"
          onClick={check}
          disabled={locked || order.length === 0}
        >
          Check
        </Button>
      )}
    </div>
  );
};
