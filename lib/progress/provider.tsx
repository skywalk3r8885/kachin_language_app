"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useAuth } from "@clerk/nextjs";

import { isGuest, subscribeToGuestMode } from "@/lib/guest";

import type { LevelId } from "@/lib/content/types";

import { localProgressStore } from "./local-store";
import { syncedProgressStore } from "./synced-store";
import * as rules from "./rules";
import {
  createInitialProgress,
  MAX_HEARTS,
  POINTS_PER_CORRECT,
  type Progress,
  type ProgressStore,
} from "./types";

type ProgressContextValue = {
  progress: Progress;
  /** False until the saved progress has been read. Guard UI on this. */
  loaded: boolean;
  /** Streak, already zeroed out if it's been broken. */
  streak: number;
  /** Countdown to the next heart, or null when full. */
  msToNextHeart: number | null;
  /** True when progress is syncing to the database rather than this device. */
  syncing: boolean;
  loseHeart: () => void;
  awardPoints: (amount?: number) => void;
  finishLesson: (lessonId: string) => void;
  /** Returns false when they can't afford it or hearts are already full. */
  refillHearts: () => boolean;
  /** Record the placement result and mark the test as done. */
  chooseLevel: (level: LevelId) => void;
  /** Mark the test as done without recording a level. */
  skipPlacement: () => void;
  reset: () => void;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const { isSignedIn, isLoaded: authLoaded } = useAuth();

  // Guests have an identity too (a cookie), so they sync like anyone else.
  const guest = useSyncExternalStore(subscribeToGuestMode, isGuest, () => false);

  const [progress, setProgress] = useState<Progress>(createInitialProgress);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  /**
   * Anyone with an identity — a Clerk session or a guest cookie — syncs to the
   * database. Someone who has neither yet stays purely local.
   *
   * Switching identity swaps the store and reloads, so one person's progress
   * never leaks into another's session.
   */
  const store: ProgressStore =
    isSignedIn || guest ? syncedProgressStore : localProgressStore;

  useEffect(() => {
    // Wait for Clerk, or we'd load from the wrong store and immediately redo it.
    if (!authLoaded) return;

    let cancelled = false;

    store.load().then((saved) => {
      if (cancelled) return;
      setProgress(rules.applyHeartRefill(saved));
      setLoaded(true);
    });

    return () => {
      cancelled = true;
    };
  }, [store, authLoaded]);

  /** Apply a rule, persist the result, and re-render. */
  const mutate = useCallback(
    (fn: (current: Progress) => Progress) => {
      setProgress((current) => {
        const next = fn(current);
        if (next === current) return current;
        void store.save(next);
        return next;
      });
    },
    [store],
  );

  // Tick once a second while hearts are regenerating, so the countdown moves
  // and the heart lands on its own.
  useEffect(() => {
    if (!loaded || progress.hearts >= MAX_HEARTS) return;

    const id = window.setInterval(() => {
      setNow(Date.now());
      mutate((current) => rules.applyHeartRefill(current));
    }, 1000);

    return () => window.clearInterval(id);
  }, [loaded, progress.hearts, mutate]);

  const loseHeart = useCallback(() => mutate(rules.loseHeart), [mutate]);

  const awardPoints = useCallback(
    (amount: number = POINTS_PER_CORRECT) =>
      mutate((current) => rules.addPoints(current, amount)),
    [mutate],
  );

  const finishLesson = useCallback(
    (lessonId: string) =>
      mutate((current) =>
        rules.touchStreak(rules.completeLesson(current, lessonId)),
      ),
    [mutate],
  );

  const refillHearts = useCallback(() => {
    const next = rules.buyHeartRefill(progress);
    if (!next) return false;
    mutate(() => next);
    return true;
  }, [progress, mutate]);

  const chooseLevel = useCallback(
    (level: LevelId) =>
      mutate((current) => ({
        ...rules.setPlacementLevel(current, level),
        placementSeen: true,
      })),
    [mutate],
  );

  const skipPlacement = useCallback(
    () =>
      mutate((current) =>
        current.placementSeen ? current : { ...current, placementSeen: true },
      ),
    [mutate],
  );

  const reset = useCallback(() => {
    const fresh = createInitialProgress();
    void store.clear();
    void store.save(fresh);
    setProgress(fresh);
  }, [store]);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      loaded,
      streak: rules.currentStreak(progress),
      msToNextHeart: rules.msUntilNextHeart(progress, now),
      syncing: Boolean(isSignedIn || guest),
      loseHeart,
      awardPoints,
      finishLesson,
      refillHearts,
      chooseLevel,
      skipPlacement,
      reset,
    }),
    [
      progress,
      loaded,
      now,
      isSignedIn,
      loseHeart,
      awardPoints,
      finishLesson,
      refillHearts,
      chooseLevel,
      skipPlacement,
      reset,
      guest,
    ],
  );

  return (
    <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error("useProgress must be used inside <ProgressProvider>");
  }
  return context;
}
