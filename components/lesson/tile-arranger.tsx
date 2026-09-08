"use client";

import { useState } from "react";

import { playTapSound } from "@/lib/audio";
import { cn } from "@/lib/utils";

type Tile = { id: string; text: string };

/** Fisher–Yates, retried so the pool isn't handed over already solved. */
function shuffleTiles(items: string[]): Tile[] {
  const tiles = items.map((text, index) => ({ id: `${index}-${text}`, text }));
  if (tiles.length < 2) return tiles;

  for (let attempt = 0; attempt < 10; attempt += 1) {
    for (let i = tiles.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
    const alreadySolved = tiles.every((tile, index) => tile.text === items[index]);
    if (!alreadySolved) break;
  }

  return tiles;
}

type Props = {
  /** The pool, in correct order — this component shuffles it. */
  items: string[];
  /** Fired once every tile has been placed, with the learner's ordering. */
  onFull?: (order: string[]) => void;
  /** Fired on every change, whether or not every tile has been used. */
  onOrderChange?: (order: string[]) => void;
  /** How the row should be marked. */
  marking: "none" | "correct" | "wrong";
  /**
   * By default marking only shows once every tile is placed, which suits
   * exercises where all tiles belong in the answer. Set this when the bank
   * holds distractors and the learner decides when they're done.
   */
  alwaysMark?: boolean;
  disabled?: boolean;
  placeholder?: string;
  /** Bigger tiles for whole words; smaller for spelling chunks. */
  size?: "sm" | "md";
};

/**
 * Drag or tap tiles into order.
 *
 * Tapping is the primary interaction because it works on touch; HTML5 drag is
 * wired up as well for mouse users. Shared by the spelling game (alphabet
 * chunks) and the sentence builder (whole words).
 */
export const TileArranger = ({
  items,
  onFull,
  onOrderChange,
  marking,
  alwaysMark = false,
  disabled = false,
  placeholder = "Tap or drag the tiles here, in order",
  size = "md",
}: Props) => {
  // Lazy initialiser: shuffles once, on the client only.
  const [tiles] = useState<Tile[]>(() => shuffleTiles(items));
  const [placed, setPlaced] = useState<Tile[]>([]);
  const [dragging, setDragging] = useState<string | null>(null);

  const bank = tiles.filter((tile) => !placed.some((p) => p.id === tile.id));
  const full = placed.length === tiles.length;
  /** Whether the marking colours apply right now. */
  const marked = alwaysMark ? placed.length > 0 : full;
  const frozen = disabled || (marked && marking === "correct");

  const update = (next: Tile[]) => {
    setPlaced(next);
    onOrderChange?.(next.map((tile) => tile.text));
    if (next.length === tiles.length) {
      onFull?.(next.map((tile) => tile.text));
    }
  };

  const placeTile = (tile: Tile, at = placed.length) => {
    if (frozen) return;
    playTapSound();
    const next = [...placed];
    next.splice(at, 0, tile);
    update(next);
  };

  const removeTile = (index: number) => {
    if (frozen) return;
    playTapSound();
    update(placed.filter((_, i) => i !== index));
  };

  const moveTile = (from: number, to: number) => {
    if (frozen || from === to) return;
    const next = [...placed];
    const [moved] = next.splice(from, 1);
    next.splice(from < to ? to - 1 : to, 0, moved);
    update(next);
  };

  const handleDrop = (event: React.DragEvent, at: number) => {
    event.preventDefault();
    const raw = event.dataTransfer.getData("text/plain");
    setDragging(null);
    if (!raw) return;

    const separator = raw.indexOf(":");
    const source = raw.slice(0, separator);
    const value = raw.slice(separator + 1);

    if (source === "bank") {
      const tile = bank.find((t) => t.id === value);
      if (tile) placeTile(tile, at);
    } else if (source === "placed") {
      moveTile(Number(value), at);
    }
  };

  const tileClass = size === "sm" ? "px-3 py-2 text-lg" : "px-4 py-2 text-xl";

  return (
    <>
      {/* Answer row */}
      <div
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => handleDrop(event, placed.length)}
        className={cn(
          "flex min-h-[76px] w-full max-w-[560px] flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-3 transition-colors depth-inset",
          (!marked || marking === "none") && "border-border bg-card",
          marked && marking === "correct" && "border-correct bg-correct-soft",
          marked && marking === "wrong" && "border-wrong bg-wrong-soft",
        )}
      >
        {placed.length === 0 && (
          <p className="text-sm font-medium text-muted-foreground">{placeholder}</p>
        )}

        {placed.map((tile, index) => (
          <button
            key={tile.id}
            type="button"
            draggable={!frozen}
            onDragStart={(event) => {
              event.dataTransfer.setData("text/plain", `placed:${index}`);
              setDragging(tile.id);
            }}
            onDragEnd={() => setDragging(null)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.stopPropagation();
              handleDrop(event, index);
            }}
            onClick={() => removeTile(index)}
            className={cn(
              "no-select cursor-grab rounded-xl border-2 border-b-4 bg-card font-bold text-foreground transition depth-button active:cursor-grabbing",
              tileClass,
              (!marked || marking === "none") && "border-border",
              marked && marking === "correct" && "border-correct-dark text-correct-text",
              marked && marking === "wrong" && "border-wrong-dark text-wrong-text",
              dragging === tile.id && "opacity-40",
            )}
          >
            {tile.text}
          </button>
        ))}
      </div>

      {/* Bank */}
      <div className="flex w-full max-w-[560px] flex-wrap items-center justify-center gap-2">
        {bank.map((tile) => (
          <button
            key={tile.id}
            type="button"
            draggable={!frozen}
            onDragStart={(event) => {
              event.dataTransfer.setData("text/plain", `bank:${tile.id}`);
              setDragging(tile.id);
            }}
            onDragEnd={() => setDragging(null)}
            onClick={() => placeTile(tile)}
            disabled={frozen}
            className={cn(
              "no-select cursor-grab rounded-xl border-2 border-b-4 border-border bg-card font-bold text-foreground transition depth-button hover:bg-muted active:cursor-grabbing active:border-b-2",
              tileClass,
              dragging === tile.id && "opacity-40",
            )}
          >
            {tile.text}
          </button>
        ))}
      </div>
    </>
  );
};
