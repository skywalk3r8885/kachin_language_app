"use client";

import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { SignInButton, SignUpButton, useAuth } from "@clerk/nextjs";

import { Button } from "@/components/ui/button";
import {
  endGuestSession,
  getGuestName,
  isGuest,
  subscribeToGuestMode,
} from "@/lib/guest";

/**
 * Shown in the sidebar to someone browsing as a guest: who they're playing as,
 * and a way into a real account.
 */
export const GuestBadge = () => {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();

  const guest = useSyncExternalStore(subscribeToGuestMode, isGuest, () => false);
  const name = useSyncExternalStore(
    subscribeToGuestMode,
    getGuestName,
    () => null,
  );

  // A signed-in user is never a guest, even if the cookies linger. Clearing
  // them notifies the store, which re-renders this — no local state to sync.
  useEffect(() => {
    if (isLoaded && isSignedIn && isGuest()) {
      endGuestSession();
    }
  }, [isLoaded, isSignedIn]);

  if (!guest || isSignedIn) return null;

  const leaveGuestMode = () => {
    endGuestSession();
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-muted p-3">
      <p className="text-xs font-semibold text-muted-foreground">
        Playing as{" "}
        <span className="break-words text-foreground">{name ?? "Guest"}</span>
      </p>

      <div className="flex gap-2">
        <SignInButton mode="modal" forceRedirectUrl="/learn">
          <Button size="sm" variant="primary" className="flex-1" onClick={leaveGuestMode}>
            Sign in
          </Button>
        </SignInButton>

        <SignUpButton mode="modal" forceRedirectUrl="/learn">
          <Button
            size="sm"
            variant="primaryOutline"
            className="flex-1"
            onClick={leaveGuestMode}
          >
            Sign up
          </Button>
        </SignUpButton>
      </div>
    </div>
  );
};
