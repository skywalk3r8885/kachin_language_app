/**
 * AUDIO
 * =====
 *
 * Two separate things live here:
 *
 * 1. Recordings — YOUR mp3 files, under /public/audio/<level_Topic>/.
 *    Content files reference them by TOKEN and the lesson's folder, e.g.
 *    token "shani_ka-ang" in lesson folder "level_1_Greeting" resolves to
 *    /audio/level_1_Greeting/shani_ka-ang.mp3
 *    See lib/content/phrase.ts for how tokens map to files.
 *
 *    A missing file is never an error and never changes the UI — the button
 *    still renders, still responds to the click, and is simply silent. That
 *    way a half-recorded lesson looks exactly like a finished one.
 *
 * 2. Game sound effects — synthesized in the browser with the Web Audio API,
 *    so there are no sound files to source, license, or load.
 */

/** Elements are reused so replaying a word doesn't re-download it. */
const elementCache = new Map<string, HTMLAudioElement>();

/**
 * Only one recording plays at a time. Tapping a second word cuts the first
 * off mid-word rather than letting them overlap — which is what you want when
 * someone is moving quickly along a sentence.
 */
let nowPlaying: HTMLAudioElement | null = null;

export function stopAudio() {
  if (!nowPlaying) return;
  nowPlaying.pause();
  nowPlaying.currentTime = 0;
  nowPlaying = null;
}

/**
 * Play a recording. `src` is a full path under /public, e.g.
 * "/audio/level_1_Greeting/shani.mp3".
 *
 * Resolves true if it played, false if it couldn't. Never throws, and never
 * reports a missing file to the UI — silence is the whole fallback.
 */
export async function playAudio(src: string): Promise<boolean> {
  if (typeof window === "undefined" || !src) return false;

  // Cut off whatever is already playing before starting this one.
  stopAudio();

  try {
    let element = elementCache.get(src);
    if (!element) {
      element = new Audio(src);
      element.preload = "none";
      elementCache.set(src, element);
    }

    element.currentTime = 0;
    nowPlaying = element;
    await element.play();

    // If another word was tapped while this one was still loading, that tap
    // already took over — don't claim playback back from it.
    if (nowPlaying === element) {
      element.onended = () => {
        if (nowPlaying === element) nowPlaying = null;
      };
    }
    return true;
  } catch {
    // File missing, decode failure, or autoplay blocked. All the same to us.
    return false;
  }
}

/**
 * Play several recordings back to back — used where an answer spans more than
 * one sentence, since each sentence is its own file.
 *
 * Starting a new sequence cancels any sequence already running, so a second
 * tap doesn't leave two overlapping playlists going.
 */
let sequenceToken = 0;

export async function playAudioSequence(srcs: string[]): Promise<void> {
  const mine = ++sequenceToken;

  for (const src of srcs) {
    if (mine !== sequenceToken) return;

    const started = await playAudio(src);
    if (!started) continue;

    const element = elementCache.get(src);
    if (!element) continue;

    await new Promise<void>((resolve) => {
      const done = () => {
        element.removeEventListener("ended", done);
        element.removeEventListener("pause", done);
        resolve();
      };
      element.addEventListener("ended", done);
      // A newer tap calls stopAudio(), which pauses — treat that as finished
      // so we don't hang here forever.
      element.addEventListener("pause", done);
    });
  }
}

// ---------------------------------------------------------------------------
// Sound effects
// ---------------------------------------------------------------------------

type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

let context: AudioContext | null = null;
let effectsMuted = false;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;

  if (!context) {
    const Ctor =
      window.AudioContext ?? (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!Ctor) return null;
    try {
      context = new Ctor();
    } catch {
      return null;
    }
  }

  // Browsers start the context suspended until a user gesture.
  if (context.state === "suspended") void context.resume();
  return context;
}

export function setEffectsMuted(muted: boolean) {
  effectsMuted = muted;
}

export function areEffectsMuted() {
  return effectsMuted;
}

/** One short note. `start` and `duration` are seconds relative to now. */
function tone(
  ctx: AudioContext,
  frequency: number,
  start: number,
  duration: number,
  type: OscillatorType = "sine",
  peak = 0.14,
) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + start);

  // Quick attack, smooth decay — square-edged gain changes click audibly.
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(peak, ctx.currentTime + start + 0.015);
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    ctx.currentTime + start + duration,
  );

  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(ctx.currentTime + start);
  oscillator.stop(ctx.currentTime + start + duration + 0.02);
}

/** Bright rising two-note chime. */
export function playCorrectSound() {
  if (effectsMuted) return;
  const ctx = getContext();
  if (!ctx) return;
  tone(ctx, 523.25, 0, 0.12); // C5
  tone(ctx, 783.99, 0.09, 0.18); // G5
}

/** Low, short buzz. */
export function playWrongSound() {
  if (effectsMuted) return;
  const ctx = getContext();
  if (!ctx) return;
  tone(ctx, 200, 0, 0.16, "square", 0.09);
  tone(ctx, 150, 0.1, 0.2, "square", 0.09);
}

/** Little fanfare for finishing a lesson. */
export function playCompleteSound() {
  if (effectsMuted) return;
  const ctx = getContext();
  if (!ctx) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
    tone(ctx, frequency, index * 0.1, 0.28);
  });
}

/** Soft tick for selecting an option. */
export function playTapSound() {
  if (effectsMuted) return;
  const ctx = getContext();
  if (!ctx) return;
  tone(ctx, 440, 0, 0.05, "triangle", 0.06);
}
