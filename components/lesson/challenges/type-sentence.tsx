"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Volume2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { playAudioSequence, stopAudio } from "@/lib/audio";
import { normaliseAnswer } from "@/lib/content/compare";
import { cn } from "@/lib/utils";
import type { ResolvedPhrase } from "@/lib/content/phrase";

type Props = {
  /** English to translate. */
  prompt: string;
  /** One entry per written line; a line may hold several recordings. */
  lines: ResolvedPhrase[][];
  onCorrect: () => void;
  onWrong: () => void;
  locked: boolean;
  /** Show the answer instead of waiting — used after a wrong attempt. */
  revealed?: boolean;
};

/**
 * One written line, which may be several recordings — each of those carries
 * its own capital, so only the one that actually starts the sentence keeps it.
 */
function joinLine(line: ResolvedPhrase[]): string {
  return line
    .map((phrase, index) =>
      index === 0
        ? phrase.display
        : phrase.display.charAt(0).toLowerCase() + phrase.display.slice(1),
    )
    .join(" ");
}

/**
 * Write the sentence in Kachin, one blank per word.
 *
 * "Word" means what a learner sees as a word, not what the token grammar calls
 * a unit: `ngai-na` is one recording but reads as two words, so it gets two
 * blanks. Learners can't tell which words are joined.
 *
 * Typing runs continuously — space or Enter moves to the next blank, backspace
 * on an empty blank steps back. Every blank turns green or red live, so a
 * fully-green sentence finishes on its own; Check is there for when something
 * is still red and they want to commit to it.
 */
export const TypeSentence = ({
  prompt,
  lines,
  onCorrect,
  onWrong,
  locked,
  revealed = false,
}: Props) => {
  /** Every blank, in order, tagged with the line it belongs to. */
  const blanks = useMemo(
    () =>
      lines.flatMap((line, lineIndex) =>
        line.flatMap((phrase) =>
          phrase.units.flatMap((unit) =>
            unit.display
              .split(/\s+/)
              .filter(Boolean)
              .map((word) => ({ lineIndex, expected: word })),
          ),
        ),
      ),
    [lines],
  );

  /** Every recording, in reading order. */
  const audio = useMemo(
    () => lines.flatMap((line) => line.map((phrase) => phrase.audio)),
    [lines],
  );

  const [values, setValues] = useState<string[]>(() => blanks.map(() => ""));
  const [solved, setSolved] = useState(false);
  const [checked, setChecked] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const matches = values.map((value, index) =>
    Boolean(
      value.trim() && normaliseAnswer(value) === normaliseAnswer(blanks[index].expected),
    ),
  );
  const allCorrect = matches.every(Boolean);
  const finished = solved || revealed;

  // Whatever this challenge was playing stops when it leaves the screen, so
  // the previous sentence isn't still talking over the next question.
  useEffect(() => stopAudio, []);

  const play = () => {
    void playAudioSequence(audio);
  };

  const focusBlank = (index: number) => {
    const el = inputs.current[index];
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  };

  const finish = () => {
    setSolved(true);
    void playAudioSequence(audio);
    onCorrect();
  };

  const commit = (next: string[]) => {
    setValues(next);

    // A fully-correct sentence doesn't need Check — it just finishes.
    const done = next.every(
      (entry, i) =>
        entry.trim() && normaliseAnswer(entry) === normaliseAnswer(blanks[i].expected),
    );
    if (done && !solved) {
      setSolved(true);
      void playAudioSequence(audio);
      onCorrect();
    }
  };

  const handleChange = (index: number, raw: string) => {
    if (locked || finished) return;

    const next = [...values];

    // A space means "done with this word" — keep what's before it here and
    // carry the rest into the blanks that follow, one word each. That's what
    // makes typing continuous, and it also means pasting or dictating the
    // whole sentence at once lands the words where they belong.
    if (raw.includes(" ") && index + 1 < blanks.length) {
      const [head, ...rest] = raw.split(" ");
      next[index] = head;

      let last = index;
      for (const word of rest) {
        if (!word) continue;
        if (last + 1 >= blanks.length) break;
        last += 1;
        next[last] = word;
      }

      commit(next);
      // A trailing space finished that word, so move past it; otherwise stay
      // on the word still being typed. Focus straight away — every blank is
      // already in the DOM, and animation frames don't fire in a background
      // tab.
      const moveOn = raw.endsWith(" ") ? last + 1 : last;
      focusBlank(Math.min(moveOn, blanks.length - 1));
      return;
    }

    // On the last blank there's nowhere to carry to, so a space ends the word
    // and anything after it is dropped.
    next[index] = raw.split(" ")[0];

    commit(next);
  };

  const handleKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Enter" && index + 1 < blanks.length) {
      event.preventDefault();
      focusBlank(index + 1);
      return;
    }

    if (event.key === "Backspace" && values[index] === "" && index > 0) {
      event.preventDefault();
      focusBlank(index - 1);
    }
  };

  const check = () => {
    if (locked || finished) return;
    setChecked(true);
    if (allCorrect) finish();
    else onWrong();
  };

  // Walk the blanks in order, breaking into a new line per entry.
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
        {lines.map((line, lineIndex) => {
          const wordCount = line.reduce(
            (total, phrase) =>
              total +
              phrase.units.reduce(
                (n, unit) => n + unit.display.split(/\s+/).filter(Boolean).length,
                0,
              ),
            0,
          );

          return (
            <div
              key={`${line.map((p) => p.token).join("+")}-${lineIndex}`}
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
                    value={revealed && !solved ? blanks[index].expected : value}
                    onChange={(event) => handleChange(index, event.target.value)}
                    onKeyDown={(event) => handleKeyDown(index, event)}
                    disabled={locked || finished}
                    aria-label={`Line ${lineIndex + 1}, word ${index + 1} of ${
                      blanks.length
                    }`}
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    className={cn(
                      "w-[120px] border-b-4 bg-transparent px-2 pb-1 text-center text-xl font-bold transition-colors outline-none",
                      revealed && !solved && "border-correct text-correct-text",
                      !revealed &&
                        !filled &&
                        "border-muted-foreground/50 text-foreground focus:border-info",
                      !revealed &&
                        filled &&
                        isCorrect &&
                        "border-correct text-correct-text",
                      !revealed &&
                        filled &&
                        !isCorrect &&
                        "border-wrong text-wrong-text",
                    )}
                  />
                );
              })}

              {/* Full stop closes each line. */}
              <span className="pb-1 text-2xl font-bold text-foreground">.</span>
            </div>
          );
        })}
      </div>

      {finished ? (
        <div className="flex flex-col items-center gap-3">
          <p className="text-center text-xl font-bold text-correct-text">
            {lines.map(joinLine).join(". ")}.
          </p>
          <Button size="lg" variant="correct" onClick={play}>
            <Volume2 className="mr-2 h-5 w-5" />
            Listen again
          </Button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm font-medium text-muted-foreground">
            {matches.filter(Boolean).length} of {blanks.length} words correct ·
            press space to move to the next word
          </p>
          <Button
            size="lg"
            variant="primary"
            onClick={check}
            disabled={locked || values.every((value) => !value.trim())}
          >
            Check
          </Button>
          {checked && !allCorrect && (
            <p className="text-sm font-semibold text-wrong-text">
              Some words aren&apos;t right yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
