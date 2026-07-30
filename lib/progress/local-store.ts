import {
  createInitialProgress,
  PROGRESS_VERSION,
  type Progress,
  type ProgressStore,
} from "./types";

const STORAGE_KEY = "kla.progress";

/**
 * Browser-backed progress. Deliberately dumb: it only reads and writes.
 * All the rules (hearts, streaks, XP) live in lib/progress/rules.ts so they
 * carry over unchanged when this is swapped for a database.
 */
export const localProgressStore: ProgressStore = {
  async load() {
    if (typeof window === "undefined") return createInitialProgress();

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialProgress();

      const parsed = JSON.parse(raw) as Partial<Progress>;
      if (parsed.version !== PROGRESS_VERSION) {
        // Shape changed since this was saved — start clean rather than guess.
        return createInitialProgress();
      }
      return { ...createInitialProgress(), ...parsed } as Progress;
    } catch {
      // Corrupt or unavailable storage (private mode, quota) — never crash the app.
      return createInitialProgress();
    }
  },

  async save(progress) {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Out of quota or storage disabled: progress just won't persist.
    }
  },

  async clear() {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nothing to do.
    }
  },
};
