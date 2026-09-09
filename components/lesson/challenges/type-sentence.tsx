"use client";

import { useMemo, useRef, useState } from "react";
import { Volume2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { playAudioSequence } from "@/lib/audio";
import { cn } from "@/lib/utils";
import type { ResolvedPhrase } from "@/lib/content/phrase";

type Props = {
  /** English to translate. */
  prompt: string;
  /** One entry per sentence. */
  sentences: ResolvedPhrase[];
  onCorrect: () => void;
  locked: boolean;
};

/**
 * Ignore case, hyphens, spacing and punctuation — the learner shouldn't lose a
 * blank to a stray apostrophe or capital.
 */
const normalise = (value: string) =>
  value.toLowerCase().replace(/[\s\-.,!?]/g, "");

/**
 * Write the sentence in Kachin, one blank per word.
 *
 * "Word" means what a learner sees as a word, not what the token grammar
 * calls a unit: `ngai-na` is one unit with one recording, but it reads as two
 * words, so it gets two blanks. Learners have no way of knowing which words
 * are joined, so the blanks follow the writing, not the audio.
 *
 * Typing runs continuously — space (or Enter) moves to the next blank, and
 * backspace on an empty blank steps back — so the whole sentence can be typed
 * without reaching for Tab.
 */
export const TypeSentence = ({ prompt, sentences, onCorrect, locked }: Props) => {
  /** Every blank, in order, tagged with the sentence it belongs to. */
  const blanks = useMemo(
    () =>
      sentences.flatMap((sentence, sentenceIndex) =>
        sentence.units.flatMap((unit) =>
          unit.display
            .split(/\s+/)
            .filter(Boolean)
            .map((word) => ({ sentenceIndex, expected: word })),
        ),
      ),
    [sentences],
  );

  const [values, setValues] = useState<string[]>(() => blanks.map(() => ""));
  const [solved, setSolved] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const matches = values.map(
    (value, index) => normalise(value) === normalise(blanks[index].expected),
  );

  const play = () => {
    void playAudioSequence(sentences.map((sentence) => sentence.audio));
  };

  const focusBlank = (index: number) => {
    const el = inputs.current[index];
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  };

  /** Apply new values, then check whether the whole thing is now right. */
  const commit = (next: string[]) => {
    setValues(next);

    const allCorrect = next.every(
      (entry, i) => normalise(entry) === normalise(blanks[i].expected),
    );
    if (allCorrect && !solved) {
      setSolved(true);
      // Each sentence is its own recording, so play them back to back.
      void playAudioSequence(sentences.map((sentence) => sentence.audio));
      onCorrect();
    }
  };

  const handleChange = (index: number, raw: string) => {
    if (locked || solved) return;

    const next = [...values];

    // A space means "done with this word" — keep what's before it here, and
    // carry anything typed after it into the following blank. That's what
    // makes typing the sentence straight through work.
    if (raw.includes(" ")) {
      const [head, ...rest] = raw.split(" ");
      next[index] = head;

      const carried = rest.join(" ").trim();
      if (index + 1 < blanks.length) {
        if (carried) next[index + 1] = carried;
        commit(next);
        // Focus straight away rather than waiting for a frame: every blank is
        // already in the DOM, and requestAnimationFrame doesn't fire in a
        // background tab, which would strand the caret mid-sentence.
        focusBlank(index + 1);
        return;
      }
    } else {
      next[index] = raw;
    }

    commit(next);
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && index + 1 < blanks.length) {
      event.preventDefault();
      focusBlank(index + 1);
      return;
    }

    // Backspace in an already-empty blank steps back, so a mistake a word ago
    // is one key away.
    if (event.key === "Backspace" && values[index] === "" && index > 0) {
      event.preventDefault();
      focusBlank(index - 1);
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

      <div className="flex w-full max-w-[820px] flex-col gap-5">
        {sentences.map((sentence, sentenceIndex) => {
          const wordCount = sentence.units.reduce(
            (total, unit) => total + unit.display.split(/\s+/).filter(Boolean).length,
            0,
          );

          return (
            <div
              key={`${sentence.token}-${sentenceIndex}`}
              className="flex flex-wrap items-end justify-center gap-x-3 gap-y-4"
            >
              {Array.from({ length: wordCount }).map(() => {
                const index = cursor++;
                const value = values[index];
                const filled = value.trim().length > 0;
                const isCorrect = matches[index];

                return (
                  <input
                    key={index}
                    ref={(el) => {
                      inputs.current[index] = el;
                    }}
                    value={value}
                    onChange={(event) => handleChange(index, event.target.value)}
                    onKeyDown={(event) => handleKeyDown(index, event)}
                    disabled={locked || solved}
                    aria-label={`Sentence ${sentenceIndex + 1}, word ${
                      index + 1
                    } of ${blanks.length}`}
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    className={cn(
                      "w-[120px] border-b-4 bg-transparent px-2 pb-1 text-center text-xl font-bold transition-colors outline-none",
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
          );
        })}
      </div>

      {solved ? (
        <div className="flex flex-col items-center gap-3">
          <p className="text-center text-xl font-bold text-correct-text">
            {sentences.map((sentence) => sentence.display).join(". ")}.
          </p>
          <Button size="lg" variant="correct" onClick={play}>
            <Volume2 className="mr-2 h-5 w-5" />
            Listen again
          </Button>
        </div>
      ) : (
        <p className="text-sm font-medium text-muted-foreground">
          {matches.filter(Boolean).length} of {blanks.length} words correct ·
          press space to move to the next word
        </p>
      )}
    </div>
  );
};
