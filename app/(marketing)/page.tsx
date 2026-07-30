// Landing page: hero, welcome message, and the sign up / sign in calls to
// action. Signed-in visitors get "Continue learning" instead.

import Image from "next/image";
import Link from "next/link";
import { Loader } from "lucide-react";
import {
  ClerkLoaded,
  ClerkLoading,
  Show,
  SignUpButton,
  SignInButton,
} from "@clerk/nextjs";

import { Button } from "@/components/ui/button";
import { GuestButton } from "@/components/guest-button";

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-[988px] flex-1 flex-col items-center justify-center gap-8 p-4 lg:flex-row lg:gap-12">
      <div className="relative mb-8 h-[240px] w-[240px] lg:mb-0 lg:h-[424px] lg:w-[424px]">
        <Image src="/hero.svg" fill alt="" priority />
      </div>

      <div className="flex flex-col items-center gap-y-8">
        <h1 className="max-w-[480px] text-center text-3xl font-bold text-foreground lg:text-4xl">
          Learn Kachin with the{" "}
          <span className="text-brand-text">Kachin Language App</span>
        </h1>

        <div className="flex w-full max-w-[330px] flex-col items-center gap-y-3">
          <ClerkLoading>
            <Loader className="h-5 w-5 animate-spin text-muted-foreground" />
          </ClerkLoading>

          <ClerkLoaded>
            <Show when="signed-out">
              {/* Clerk 7: forceRedirectUrl replaced afterSignInUrl/afterSignUpUrl. */}
              <SignUpButton
                mode="modal"
                forceRedirectUrl="/learn"
                signInForceRedirectUrl="/learn"
              >
                <Button size="lg" variant="primary" className="w-full">
                  Get Started
                </Button>
              </SignUpButton>

              <SignInButton
                mode="modal"
                forceRedirectUrl="/learn"
                signUpForceRedirectUrl="/learn"
              >
                <Button size="lg" variant="primaryOutline" className="w-full">
                  I already have an account
                </Button>
              </SignInButton>
            </Show>

            <Show when="signed-in">
              <Button size="lg" variant="primary" className="w-full" asChild>
                <Link href="/learn">Continue Learning</Link>
              </Button>
            </Show>
          </ClerkLoaded>

          {/* No account needed — progress is kept on this device. Signing in
              stays available from the sidebar at any time. */}
          <GuestButton />
        </div>
      </div>
    </div>
  );
}
