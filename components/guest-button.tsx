"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { enableGuestMode } from "@/lib/guest";

/** "Skip login" — starts learning without an account. */
export const GuestButton = () => {
  const router = useRouter();

  const start = () => {
    enableGuestMode();
    // Refresh so the middleware sees the new cookie on the next request.
    router.push("/learn");
    router.refresh();
  };

  return (
    <Button size="lg" variant="secondaryOutline" className="w-full" onClick={start}>
      Skip login — just start learning
    </Button>
  );
};
