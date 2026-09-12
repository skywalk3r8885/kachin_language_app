"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** How long to keep trying before accepting the page isn't going to get taller. */
const GIVE_UP_AFTER_MS = 1500;
const RETRY_EVERY_MS = 50;

/**
 * Puts the lesson list back where it was.
 *
 * Finishing a lesson navigates back to /learn, and Next.js starts a fresh page
 * at the top — which on a phone means scrolling past everything you've already
 * done to reach the next one. Remembering the offset keeps the lesson you just
 * finished under your thumb.
 *
 * sessionStorage rather than a ref: the position has to survive a real
 * navigation, but shouldn't outlive the tab.
 *
 * The retry loop is a timer rather than requestAnimationFrame because the list
 * only reaches full height once saved progress arrives, and animation frames
 * stop firing altogether in a background tab — exactly where someone parks the
 * app between lessons.
 */
export const RestoreScroll = ({ storageKey }: { storageKey: string }) => {
  const pathname = usePathname();
  const key = `kla.scroll.${storageKey}`;

  useEffect(() => {
    let timer = 0;
    let cancelled = false;
    /** While true, the page is still being put back — don't record anything. */
    let restoring = true;

    const read = () => {
      try {
        return Number(sessionStorage.getItem(key)) || 0;
      } catch {
        return 0;
      }
    };

    const write = (value: number) => {
      try {
        sessionStorage.setItem(key, String(value));
      } catch {
        // Storage unavailable — the position just won't be remembered.
      }
    };

    const target = read();
    const startedAt = Date.now();

    const settle = () => {
      if (cancelled) return;

      const reachable =
        document.documentElement.scrollHeight - window.innerHeight;

      if (reachable >= target) {
        window.scrollTo(0, target);
        // Landed (allowing for sub-pixel rounding) — we're done.
        if (Math.abs(window.scrollY - target) <= 1) {
          restoring = false;
          return;
        }
      }

      if (Date.now() - startedAt < GIVE_UP_AFTER_MS) {
        timer = window.setTimeout(settle, RETRY_EVERY_MS);
      } else {
        restoring = false;
      }
    };

    if (target > 0) settle();
    else restoring = false;

    const remember = () => {
      // The zeroes the page reports on the way in would erase the very
      // position we're trying to restore.
      if (restoring) return;
      write(window.scrollY);
    };

    window.addEventListener("scroll", remember, { passive: true });
    // Leaving by link doesn't fire scroll, so capture on the way out too.
    window.addEventListener("pagehide", remember);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      remember();
      window.removeEventListener("scroll", remember);
      window.removeEventListener("pagehide", remember);
    };
  }, [key, pathname]);

  return null;
};
