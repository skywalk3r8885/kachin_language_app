"use client";

import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { SignInButton, SignUpButton, useAuth } from "@clerk/nextjs";

import { Button } from "@/components/ui/button";
import { disableGuestMode, isGuest, subscribeToGuestMode } from "@/lib/guest";

/**
 * Shown in the sidebar to someone browsing as a guest, so they always have a
 * way into a real account — and a way to see that their progress is only
 * saved on this device.
 */
export const GuestBadge = () => {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();

  const guest = useSyncExternalStore(subscribeToGuestMode, isGuest, () => false);

  // A signed-in user is never a guest, even if the cookie lingers. Clearing it
  // notifies the store, which re-renders this — no local state to keep in sync.
  useEffect(() => {
    if (isLoaded && isSignedIn && isGuest()) {
      disableGuestMode();
    }
  }, [isLoaded, isSignedIn]);

  if (!guest || isSignedIn) return null;

  const leaveGuestMode = () => {
    disableGuestMode();
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-2 rounded-xl border-2 border-border bg-muted p-3">
      <p className="text-xs font-semibold text-muted-foreground">
        Browsing as a guest. Progress is saved on this device only.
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
