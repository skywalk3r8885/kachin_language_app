"use client";

import { useState } from "react";

import { AudioButton } from "@/components/audio-button";
import { Button } from "@/components/ui/button";
import { TileArranger } from "@/components/lesson/tile-arranger";
import { playAudio } from "@/lib/audio";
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
};

/** Ignore case, hyphens and spacing, so "hkrum-zup" matches "Hkrum zup". */
const normalise = (value: string) => value.toLowerCase().replace(/[\s-]/g, "");

export const BuildSentence = ({
  target,
  words,
  onCorrect,
  onWrong,
  locked,
}: Props) => {
  const [order, setOrder] = useState<string[]>([]);
  const [marking, setMarking] = useState<"none" | "correct" | "wrong">("none");

  // Tiles show the display form, so the learner reads normal Kachin rather
  // than the hyphenated filename form.
  const [tiles] = useState(() => words.map(unitToDisplay));
  const expected = target.units.map((unit) => unit.display);

  const check = () => {
    if (locked || marking === "correct" || order.length === 0) return;

    const isCorrect =
      order.length === expected.length &&
      order.every((word, index) => normalise(word) === normalise(expected[index]));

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
        marking={marking}
        alwaysMark
        disabled={locked}
        placeholder="Tap or drag the words here, in order"
      />

      {marking === "correct" ? (
        <div className="flex items-center gap-3">
          <p className="text-xl font-bold text-correct-text">{target.display}</p>
          <AudioButton src={target.audio} label={`Play ${target.display}`} />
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
