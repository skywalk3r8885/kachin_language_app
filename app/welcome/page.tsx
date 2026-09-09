"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  MAX_NAME_LENGTH,
  isValidName,
  sanitiseName,
  startGuestSession,
} from "@/lib/guest";
import { cn } from "@/lib/utils";

/**
 * Name entry for someone who skipped signing in.
 *
 * The name is the whole identity here: it's what the leaderboard shows and
 * what the database row is labelled with, exactly as a Clerk account name
 * would be. Straight to the placement test afterwards.
 *
 * Public route — see proxy.ts.
 */
export default function WelcomePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);

  const cleaned = sanitiseName(name);
  const valid = isValidName(name);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (!valid) return;

    startGuestSession(name);
    // Everyone starts with the placement test.
    router.push("/placement");
    router.refresh();
  };

  return (
    <main className="mx-auto flex w-full max-w-[520px] flex-1 flex-col items-center justify-center gap-8 p-6">
      <Image src="/mascot.svg" alt="" width={96} height={96} priority />

      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-3xl font-bold text-foreground">What should we call you?</h1>
        <p className="text-muted-foreground">
          This is the name that shows on the leaderboard. You can start
          learning straight away — no account needed.
        </p>
      </div>

      <form onSubmit={submit} className="flex w-full flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="guest-name" className="sr-only">
            Your name
          </label>

          <input
            id="guest-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onBlur={() => setTouched(true)}
            // A little slack over the limit so typing doesn't feel jammed;
            // sanitiseName trims it to MAX_NAME_LENGTH on submit.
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

        <Button type="submit" size="lg" variant="primary" disabled={!valid}>
          Start learning
        </Button>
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
