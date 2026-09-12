"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Info, Loader } from "lucide-react";

import { Button } from "@/components/ui/button";
import { checkGuestName } from "@/lib/progress/guest-actions";
import {
  MAX_NAME_LENGTH,
  adoptGuestSession,
  getGuestId,
  isValidName,
  sanitiseName,
  startGuestSession,
} from "@/lib/guest";
import { cn } from "@/lib/utils";

type Taken = { ownerId: string; displayName: string; points: number };

/**
 * Name entry for someone who skipped signing in.
 *
 * The name is the whole identity: it labels the database row, shows on the
 * leaderboard, and — because there's no account — it's also how they find
 * their progress again on another device. So a name already in use has to be
 * resolved rather than silently shared: either it's them coming back, or they
 * need a different one.
 *
 * Public route — see proxy.ts.
 */
export default function WelcomePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [taken, setTaken] = useState<Taken | null>(null);

  const cleaned = sanitiseName(name);
  const valid = isValidName(name);

  /**
   * No router.refresh() alongside these pushes. Refreshing re-renders the
   * route that was current when it was queued — this page — and cancels the
   * navigation, leaving the name form on screen with the cookies already
   * written. Nothing needs it: the cookies go out with the next request, and
   * everything that reads them on the client subscribes to them directly.
   */
  const startFresh = () => {
    startGuestSession(name);
    router.push("/placement");
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setTouched(true);
    setTaken(null);
    if (!valid || busy) return;

    setBusy(true);
    const result = await checkGuestName(name);
    setBusy(false);

    if (result.status === "taken") {
      // Already us on this device? Just carry on.
      if (getGuestId() && result.ownerId === `guest:${getGuestId()}`) {
        startFresh();
        return;
      }
      setTaken(result);
      return;
    }

    // "free", "invalid" and "unavailable" all continue — a database that
    // can't be reached shouldn't stop someone learning.
    startFresh();
  };

  const continueAsExisting = () => {
    if (!taken) return;
    if (adoptGuestSession(taken.ownerId, taken.displayName)) {
      // Their saved progress decides what happens next, including whether the
      // placement test still needs doing.
      router.push("/learn");
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-[520px] flex-1 flex-col items-center justify-center gap-8 p-6">
      <Image src="/mascot.png" alt="" width={96} height={96} priority />

      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-3xl font-bold text-foreground">What should we call you?</h1>
        <p className="text-muted-foreground">
          This is the name that shows on the leaderboard. You can start
          learning straight away — no account needed.
        </p>
      </div>

      <p className="flex items-start gap-2 rounded-2xl border-2 border-info/30 bg-info-soft px-4 py-3 text-sm font-medium text-info-text">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Remember this name. Type the same one next time you play as a guest
          and you&apos;ll get your progress back — otherwise you&apos;ll start
          from scratch.
        </span>
      </p>

      <form onSubmit={submit} className="flex w-full flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="guest-name" className="sr-only">
            Your name
          </label>

          <input
            id="guest-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setTaken(null);
            }}
            onBlur={() => setTouched(true)}
            maxLength={MAX_NAME_LENGTH + 10}
            autoFocus
            autoComplete="nickname"
            placeholder="Your name"
            aria-describedby="guest-name-help"
            aria-invalid={touched && !valid}
            className={cn(
              "w-full rounded-2xl border-2 bg-card px-5 py-4 text-center text-xl font-bold text-foreground outline-none depth-inset",
              touched && !valid
                ? "border-wrong focus:border-wrong"
                : "border-border focus:border-brand",
            )}
          />

          <p
            id="guest-name-help"
            className={cn(
              "text-center text-sm",
              touched && !valid ? "text-wrong-text" : "text-muted-foreground",
            )}
          >
            {touched && !valid
              ? "Please enter a name."
              : `Up to ${MAX_NAME_LENGTH} characters. ${cleaned.length}/${MAX_NAME_LENGTH}`}
          </p>
        </div>

        {taken ? (
          <div className="flex flex-col gap-3 rounded-2xl border-2 border-reward/40 bg-reward-soft p-4">
            <p className="text-sm font-semibold text-reward-text">
              Someone is already learning as{" "}
              <span className="font-bold">{taken.displayName}</span> with{" "}
              {taken.points} points. Is that you?
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                variant="primary"
                className="flex-1"
                onClick={continueAsExisting}
              >
                Yes, that&apos;s me
              </Button>
              <Button
                type="button"
                variant="primaryOutline"
                className="flex-1"
                onClick={() => {
                  setTaken(null);
                  setName("");
                  document.getElementById("guest-name")?.focus();
                }}
              >
                Use another name
              </Button>
            </div>
          </div>
        ) : (
          <Button type="submit" size="lg" variant="primary" disabled={!valid || busy}>
            {busy ? <Loader className="h-5 w-5 animate-spin" /> : "Start learning"}
          </Button>
        )}
      </form>

      <Link
        href="/"
        className="text-sm font-semibold text-muted-foreground underline"
      >
        Back
      </Link>
    </main>
  );
}
