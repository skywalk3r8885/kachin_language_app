"use client";

import { useSyncExternalStore } from "react";

import {
  DEFAULT_THEME,
  THEME_ID_STORAGE_KEY,
  getThemeMeta,
  isThemeId,
  nextTheme,
  type ThemeId,
} from "@/lib/theme";
import { cn } from "@/lib/utils";

/**
 * The active palette lives on <html data-theme>, set before first paint by the
 * bootstrap script in the root layout. We read it from there rather than
 * keeping a second copy in React state, so the two can never disagree.
 */
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getTheme(): ThemeId {
  const value = document.documentElement.getAttribute("data-theme");
  return isThemeId(value) ? value : DEFAULT_THEME;
}

/**
 * Switches palette. Independent of the dark mode button — each theme has its
 * own light and dark variant, so the two can be combined freely.
 */
export const ThemeSelector = ({ className }: { className?: string }) => {
  const theme = useSyncExternalStore(subscribe, getTheme, () => DEFAULT_THEME);

  const current = getThemeMeta(theme);
  const upcoming = getThemeMeta(nextTheme(theme));

  const choose = () => {
    const next = nextTheme(theme);
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(THEME_ID_STORAGE_KEY, next);
    } catch {
      // Storage unavailable — the choice just won't stick between visits.
    }
    for (const listener of listeners) listener();
  };

  return (
    <button
      type="button"
      onClick={choose}
      aria-label={`Theme: ${current.name}. Switch to ${upcoming.name}.`}
      title={`${current.name} — tap for ${upcoming.name}`}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-xl border-2 border-border px-2.5 transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className,
      )}
    >
      {current.swatches.map((colour) => (
        <span
          key={colour}
          className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10"
          style={{ backgroundColor: colour }}
        />
      ))}
    </button>
  );
};
