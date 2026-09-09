"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";

import { useProgress } from "@/lib/progress";

/**
 * Sends a first-time learner to the placement test.
 *
 * Everyone takes it once — signed in or guest — so the app knows where to
 * start them. Skipping it on the test page still marks it seen, so nobody
 * gets bounced here twice.
 */
export const PlacementGate = () => {
  const { progress, loaded } = useProgress();
  const router = useRouter();
  const pathname = usePathname();

  const needsPlacement = loaded && !progress.placementSeen;
  // Guard against redirecting the placement page to itself.
  const redirect = needsPlacement && pathname !== "/placement";

  useEffect(() => {
    if (redirect) router.replace("/placement");
  }, [redirect, router]);

  return null;
};
