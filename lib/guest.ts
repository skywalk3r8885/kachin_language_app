/**
 * GUEST MODE
 * ==========
 * Lets someone use the whole app — including the leaderboard — without
 * creating an account.
 *
 * A guest gets two cookies:
 *
 *   kla_guest_id    a random UUID, their identity in the database
 *   kla_guest_name  the name they typed, used wherever a Clerk name would be
 *
 * Cookies rather than localStorage because proxy.ts (the middleware) and the
 * server actions both need to see them, and neither runs in the browser.
 *
 * They're readable by client script on purpose: the sidebar shows the name,
 * and the progress provider needs to know whether to sync. A guest id isn't a
 * security boundary — it guards nothing but the guest's own progress, and it's
 * a random UUID, so it isn't guessable. Signing in with Clerk still works and
 * takes precedence.
 */

export const GUEST_ID_COOKIE = "kla_guest_id";
export const GUEST_NAME_COOKIE = "kla_guest_name";

/** Long enough that a guest isn't asked again on every visit. */
const MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export const MAX_NAME_LENGTH = 20;
export const MIN_NAME_LENGTH = 1;

/**
 * Clean a typed name so it can't break a layout or smuggle anything through.
 *
 * React escapes the text on render, so this isn't about XSS — it's about a
 * name being a sane length and not containing invisible or control characters
 * that would make the leaderboard look broken.
 */
export function sanitiseName(raw: string): string {
  // Filtering by code point rather than a regex character class keeps this
  // source plain ASCII — the characters being removed are invisible, so a
  // literal class would be unreadable and easy to corrupt when edited.
  const stripped = Array.from(raw)
    .map((character) => {
      const code = character.codePointAt(0) ?? 0;

      // Tab, newline and friends are control characters, but they're also
      // whitespace — turn them into spaces rather than deleting them, or
      // "Naw<tab>Ki" would come out as "NawKi".
      if (code === 0x09 || (code >= 0x0a && code <= 0x0d)) return " ";
      if (code === 0x2028 || code === 0x2029) return " "; // line/paragraph separators

      if (code <= 0x1f) return ""; // remaining C0 controls
      if (code >= 0x7f && code <= 0x9f) return ""; // DEL + C1 controls
      if (code >= 0x200b && code <= 0x200f) return ""; // zero-width, bidi marks
      if (code >= 0x202a && code <= 0x202e) return ""; // bidi overrides
      if (code >= 0x2066 && code <= 0x2069) return ""; // bidi isolates
      if (code === 0xfeff) return ""; // byte order mark

      return character;
    })
    .join("");

  // Collapse any run of whitespace to a single space.
  return stripped.replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH).trim();
}

export function isValidName(raw: string): boolean {
  return sanitiseName(raw).length >= MIN_NAME_LENGTH;
}

/** Guest ids are UUIDs; anything else in the cookie is ignored. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isGuestId(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

// ---------------------------------------------------------------------------
// Browser side
// ---------------------------------------------------------------------------

/**
 * The cookies are external state, so components subscribe to them rather than
 * mirroring them into React state from an effect.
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

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${name}=`;
  const entry = document.cookie
    .split("; ")
    .find((part) => part.startsWith(prefix));
  return entry ? decodeURIComponent(entry.slice(prefix.length)) : null;
}

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${MAX_AGE_SECONDS}; samesite=lax`;
}

function newGuestId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  // Very old browsers — good enough for an id that only has to be unique.
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

/**
 * Start (or rename) a guest session. Keeps the existing id when there is one,
 * so changing your name doesn't orphan your progress.
 */
export function startGuestSession(rawName: string): string {
  const name = sanitiseName(rawName);
  const id = getGuestId() ?? newGuestId();

  writeCookie(GUEST_ID_COOKIE, id);
  writeCookie(GUEST_NAME_COOKIE, name);
  notify();
  return id;
}

/**
 * Take over an existing guest identity — used when someone types a name that's
 * already in the database and confirms it's theirs, typically on a new phone.
 * `userId` is the stored "guest:<uuid>" form.
 */
export function adoptGuestSession(userId: string, name: string): boolean {
  const id = userId.startsWith("guest:") ? userId.slice("guest:".length) : userId;
  if (!isGuestId(id)) return false;

  writeCookie(GUEST_ID_COOKIE, id);
  writeCookie(GUEST_NAME_COOKIE, sanitiseName(name));
  notify();
  return true;
}

export function endGuestSession() {
  for (const name of [GUEST_ID_COOKIE, GUEST_NAME_COOKIE]) {
    document.cookie = `${name}=; path=/; max-age=0; samesite=lax`;
  }
  notify();
}

export function getGuestId(): string | null {
  const value = readCookie(GUEST_ID_COOKIE);
  return isGuestId(value) ? value : null;
}

export function getGuestName(): string | null {
  const value = readCookie(GUEST_NAME_COOKIE);
  return value ? sanitiseName(value) : null;
}

export function isGuest(): boolean {
  return getGuestId() !== null;
}
