/**
 * GUEST MODE
 * ==========
 * Lets someone use the whole app without creating an account.
 *
 * It's a cookie rather than localStorage because proxy.ts (the middleware)
 * decides whether to demand a Clerk session, and middleware runs on the server
 * where localStorage doesn't exist.
 *
 * Signing in with Clerk still works exactly as before — guest mode only
 * removes the requirement, it never blocks the real thing.
 */

export const GUEST_COOKIE = "kla_guest";

/** A year — long enough that a guest isn't nagged on every visit. */
const MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

/**
 * The cookie is external state, so components subscribe to it rather than
 * mirroring it into React state from an effect.
 */
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

export function subscribeToGuestMode(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function enableGuestMode() {
  document.cookie = `${GUEST_COOKIE}=1; path=/; max-age=${MAX_AGE_SECONDS}; samesite=lax`;
  notify();
}

export function disableGuestMode() {
  document.cookie = `${GUEST_COOKIE}=; path=/; max-age=0; samesite=lax`;
  notify();
}

export function isGuest() {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split("; ")
    .some((entry) => entry === `${GUEST_COOKIE}=1`);
}
