"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { getGuestName, isGuest, subscribeToGuestMode } from "@/lib/guest";

/**
 * The no-account route into the app.
 *
 * A returning guest gets straight back in — landing on the sign-in page and
 * being asked for a name again is what made it feel like starting over.
 * Someone new goes to /welcome to choose a name first, since a guest still
 * needs one for the leaderboard.
 */
export const GuestButton = () => {
  const guest = useSyncExternalStore(subscribeToGuestMode, isGuest, () => false);
  const name = useSyncExternalStore(
    subscribeToGuestMode,
    getGuestName,
    () => null,
  );

  if (guest) {
    return (
      <Button size="lg" variant="secondaryOutline" className="w-full" asChild>
        <Link href="/learn">
          {name ? `Continue as ${name}` : "Continue as guest"}
        </Link>
      </Button>
    );
  }

  return (
    <Button size="lg" variant="secondaryOutline" className="w-full" asChild>
      <Link href="/welcome">Skip login — just start learning</Link>
    </Button>
  );
};
