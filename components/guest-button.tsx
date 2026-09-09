"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";

/**
 * "Skip login" — goes to the name step rather than straight into the app,
 * because a guest still needs a name for the leaderboard.
 */
export const GuestButton = () => (
  <Button size="lg" variant="secondaryOutline" className="w-full" asChild>
    <Link href="/welcome">Skip login — just start learning</Link>
  </Button>
);
