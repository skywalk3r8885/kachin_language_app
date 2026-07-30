"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "@clerk/nextjs";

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
  chooseLevel: (level: LevelId) => void;
  reset: () => void;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const { isSignedIn, isLoaded: authLoaded } = useAuth();

  const [progress, setProgress] = useState<Progress>(createInitialProgress);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  /**
   * Signed-in learners sync to the database; guests stay on this device.
   * Switching accounts swaps the store and reloads, so one person's progress
   * never leaks into another's session.
   */
  const store: ProgressStore = isSignedIn ? syncedProgressStore : localProgressStore;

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
      mutate((current) => rules.setPlacementLevel(current, level)),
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
      syncing: Boolean(isSignedIn),
      loseHeart,
      awardPoints,
      finishLesson,
      refillHearts,
      chooseLevel,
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
      reset,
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
