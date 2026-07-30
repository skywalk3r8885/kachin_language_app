import { loadServerProgress, saveServerProgress } from "./actions";
import { localProgressStore } from "./local-store";
import type { Progress, ProgressStore } from "./types";

/**
 * Progress for a signed-in learner: the database is the source of truth, with
 * localStorage kept alongside it as a cache.
 *
 * Why both:
 *  - writes hit localStorage first so the UI never waits on the network, and
 *    a dropped connection mid-lesson doesn't lose the last few answers;
 *  - the first load after signing in finds no row yet, so whatever the person
 *    built up as a guest gets pushed up instead of thrown away.
 *
 * If there's no DATABASE_URL the server actions return null/false and this
 * behaves exactly like the plain local store.
 */
export const syncedProgressStore: ProgressStore = {
  async load() {
    const remote = await loadServerProgress();
    if (remote) {
      // Keep the local cache in step with what the server just told us.
      await localProgressStore.save(remote);
      return remote;
    }

    // Nothing saved server-side yet — carry across whatever is on this device
    // (typically progress made as a guest before signing in).
    const local = await localProgressStore.load();
    void saveServerProgress(local);
    return local;
  },

  async save(progress: Progress) {
    // Local first: instant, and survives a failed request.
    await localProgressStore.save(progress);
    // Best effort — a failed sync is retried by the next save.
    void saveServerProgress(progress);
  },

  async clear() {
    await localProgressStore.clear();
  },
};
