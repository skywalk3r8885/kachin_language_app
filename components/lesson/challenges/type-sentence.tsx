"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { playAudioSequence } from "@/lib/audio";
import { cn } from "@/lib/utils";
import type { ResolvedPhrase } from "@/lib/content/phrase";

type Props = {
  /** English to translate. */
  prompt: string;
  /** One entry per sentence; each unit inside is one blank. */
  sentences: ResolvedPhrase[];
  onCorrect: () => void;
  locked: boolean;
};

/**
 * Ignore case, hyphens, spacing and punctuation. `ngai-na` is one blank, and
 * the learner may reasonably type "ngai na", "ngaina" or "Ngai-Na".
 */
const normalise = (value: string) =>
  value
    .toLowerCase()
    .replace(/[\s\-.,!?]/g, "");

export const TypeSentence = ({ prompt, sentences, onCorrect, locked }: Props) => {
  /** Flat list of every blank, tagged with which sentence it belongs to. */
  const blanks = sentences.flatMap((sentence, sentenceIndex) =>
    sentence.units.map((unit) => ({ sentenceIndex, expected: unit.display })),
  );

  const [values, setValues] = useState<string[]>(() => blanks.map(() => ""));
  const [solved, setSolved] = useState(false);

  const matches = values.map(
    (value, index) => normalise(value) === normalise(blanks[index].expected),
  );

  const replay = () => {
    void playAudioSequence(sentences.map((sentence) => sentence.audio));
  };

  const setValue = (index: number, value: string) => {
    if (locked || solved) return;

    const next = [...values];
    next[index] = value;
    setValues(next);

    const allCorrect = next.every(
      (entry, i) => normalise(entry) === normalise(blanks[i].expected),
    );
    if (allCorrect) {
      setSolved(true);
      // Each sentence is its own recording, so play them back to back.
      void playAudioSequence(sentences.map((sentence) => sentence.audio));
      onCorrect();
    }
  };

  // Walk the blanks in order, breaking into a new line at each sentence.
  let cursor = 0;

  return (
    <div className="flex flex-col items-center gap-8">
      <h2 className="text-center text-2xl font-bold text-foreground lg:text-3xl">
        Write the sentence below in Kachin.
      </h2>

      <p className="max-w-[640px] rounded-2xl border border-border bg-card px-6 py-4 text-center text-xl font-bold text-foreground depth-card">
        {prompt}
      </p>

      <div className="flex w-full max-w-[760px] flex-col gap-5">
        {sentences.map((sentence, sentenceIndex) => (
          <div
            key={`${sentence.token}-${sentenceIndex}`}
            className="flex flex-wrap items-end justify-center gap-x-3 gap-y-4"
          >
            {sentence.units.map((unit) => {
              const index = cursor++;
              const value = values[index];
              const filled = value.trim().length > 0;
              const isCorrect = matches[index];

              return (
                <input
                  key={`${unit.token}-${index}`}
                  value={value}
                  onChange={(event) => setValue(index, event.target.value)}
                  disabled={locked || solved}
                  aria-label={`Sentence ${sentenceIndex + 1}, word ${
                    index + 1
                  } of ${blanks.length}`}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className={cn(
                    "w-[130px] border-b-4 bg-transparent px-2 pb-1 text-center text-xl font-bold transition-colors outline-none",
                    !filled &&
                      "border-muted-foreground/50 text-foreground focus:border-info",
                    filled && isCorrect && "border-correct text-correct-text",
                    filled && !isCorrect && "border-wrong text-wrong-text",
                  )}
                />
              );
            })}

            {/* Full stop closes each sentence. */}
            <span className="pb-1 text-2xl font-bold text-foreground">.</span>
          </div>
        ))}
      </div>

      {solved ? (
        <div className="flex flex-col items-center gap-3">
          <p className="text-center text-xl font-bold text-correct-text">
            {sentences.map((sentence) => sentence.display).join(". ")}.
          </p>
          <Button size="lg" variant="correct" onClick={replay}>
            <Volume2 className="mr-2 h-5 w-5" />
            Listen again
          </Button>
        </div>
      ) : (
        <p className="text-sm font-medium text-muted-foreground">
          {matches.filter(Boolean).length} of {blanks.length} words correct
        </p>
      )}
    </div>
  );
};
