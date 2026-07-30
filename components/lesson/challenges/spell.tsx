"use client";

import Image from "next/image";
import { useState } from "react";

import { AudioButton } from "@/components/audio-button";
import { TileArranger } from "@/components/lesson/tile-arranger";
import type { ResolvedPhrase } from "@/lib/content/phrase";

type Props = {
  /** The word being spelled — supplies the picture, the audio and the answer. */
  target: ResolvedPhrase;
  /** Kachin alphabet chunks in the correct order. */
  chunks: string[];
  onCorrect: () => void;
  onWrong: () => void;
  locked: boolean;
};

/**
 * Spell the word from its picture.
 *
 * The word itself is never shown — the image is the only clue, which is what
 * makes it a spelling test rather than a copying exercise.
 */
export const Spell = ({ target, chunks, onCorrect, onWrong, locked }: Props) => {
  const [marking, setMarking] = useState<"none" | "correct" | "wrong">("none");

  const handleFull = (order: string[]) => {
    const isCorrect = order.every((chunk, index) => chunk === chunks[index]);
    setMarking(isCorrect ? "correct" : "wrong");
    if (isCorrect) onCorrect();
    else onWrong();
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <h2 className="text-center text-2xl font-bold text-foreground lg:text-3xl">
        Spell the word
      </h2>

      {target.image && (
        <div className="relative h-[160px] w-[160px] lg:h-[210px] lg:w-[210px]">
          <Image src={target.image} alt="" fill className="rounded-2xl object-contain" />
        </div>
      )}

      <TileArranger
        items={chunks}
        onFull={handleFull}
        marking={marking}
        disabled={locked}
        size="sm"
        placeholder="Tap or drag the letters here, in order"
      />

      {marking === "correct" && (
        <div className="flex items-center gap-3">
          <p className="text-xl font-bold text-correct-text">{target.display}</p>
          <AudioButton src={target.audio} label={`Play ${target.display}`} />
        </div>
      )}
    </div>
  );
};
