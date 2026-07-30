"use client";

import { useState } from "react";

import { HeartIcon, JadeGem } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { playCorrectSound, playWrongSound } from "@/lib/audio";
import { MAX_HEARTS, REFILL_COST_POINTS, useProgress } from "@/lib/progress";

export default function ShopPage() {
  const { progress, loaded, refillHearts, awardPoints } = useProgress();
  const [message, setMessage] = useState<string | null>(null);

  const heartsFull = progress.hearts >= MAX_HEARTS;
  const canAfford = progress.points >= REFILL_COST_POINTS;

  const handleRefill = () => {
    const bought = refillHearts();
    if (bought) {
      playCorrectSound();
      setMessage("Hearts refilled!");
    } else {
      playWrongSound();
      setMessage(
        heartsFull
          ? "Your hearts are already full."
          : `You need ${REFILL_COST_POINTS - progress.points} more points.`,
      );
    }
  };

  /**
   * Prototype freebie: hands out exactly enough jade for one heart refill, so
   * testers never get stuck behind the 30-minute timer. Delete this card (and
   * this handler) when the app goes properly live.
   */
  const handleFreeJade = () => {
    awardPoints(REFILL_COST_POINTS);
    playCorrectSound();
    setMessage(`+${REFILL_COST_POINTS} free jade!`);
  };

  if (!loaded) {
    return <p className="text-muted-foreground">Loading…</p>;
  }

  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <JadeGem className="h-14 w-14" />
        <h1 className="text-3xl font-bold text-foreground">Shop</h1>
        <p className="text-muted-foreground">
          You have{" "}
          <span className="font-bold text-brand-text">{progress.points} points</span> to
          spend.
        </p>
      </div>

      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border-2 border-b-4 border-border bg-card p-6 sm:flex-row">
        <div className="flex items-center gap-4">
          <HeartIcon className="h-12 w-12" />
          <div>
            <h2 className="text-lg font-bold text-foreground">Refill hearts</h2>
            <p className="text-sm text-muted-foreground">
              Fill all {MAX_HEARTS} hearts straight away.
            </p>
          </div>
        </div>

        <Button
          variant={heartsFull || !canAfford ? "default" : "super"}
          size="lg"
          onClick={handleRefill}
          disabled={heartsFull || !canAfford}
          className="shrink-0"
        >
          {heartsFull ? "Full" : `${REFILL_COST_POINTS} points`}
        </Button>
      </div>

      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border-2 border-b-4 border-reward/50 bg-reward-soft p-6 sm:flex-row">
        <div className="flex items-center gap-4">
          <JadeGem className="h-12 w-12" />
          <div>
            <h2 className="text-lg font-bold text-foreground">Free jade</h2>
            <p className="text-sm text-muted-foreground">
              Grab {REFILL_COST_POINTS} jade — enough for one heart refill.
            </p>
          </div>
        </div>

        <Button variant="super" size="lg" onClick={handleFreeJade} className="shrink-0">
          Get free jade
        </Button>
      </div>

      {message && (
        <p role="status" className="text-center font-semibold text-foreground">
          {message}
        </p>
      )}

      <p className="text-center text-sm text-muted-foreground">
        Hearts also come back on their own — one every 30 minutes.
      </p>
    </div>
  );
}
