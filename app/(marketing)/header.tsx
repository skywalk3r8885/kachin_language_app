// Marketing header: mascot logo, app name, and sign in / user button.

"use client";

import Image from "next/image";
import { Loader } from "lucide-react";
import {
  ClerkLoaded,
  ClerkLoading,
  Show,
  SignInButton,
  UserButton,
} from "@clerk/nextjs";

import { Button } from "@/components/ui/button";

export const Header = () => {
  return (
    <header className="h-20 w-full border-b-2 border-border px-4">
      <div className="mx-auto flex h-full items-center justify-between lg:max-w-screen-lg">
        <div className="flex items-center gap-x-3 pl-4">
          <Image src="/mascot.svg" height={40} width={40} alt="" />
          <h1 className="text-2xl font-extrabold tracking-wide text-brand-text">
            Kachin Language App
          </h1>
        </div>

        <ClerkLoading>
          <Loader className="h-5 w-5 animate-spin text-muted-foreground" />
        </ClerkLoading>

        <ClerkLoaded>
          <Show when="signed-in">
            {/* Clerk 7 removed afterSignOutUrl here — it's on <ClerkProvider>. */}
            <UserButton />
          </Show>

          <Show when="signed-out">
            <SignInButton
              mode="modal"
              forceRedirectUrl="/learn"
              signUpForceRedirectUrl="/learn"
            >
              <Button size="lg" variant="ghost">
                Login
              </Button>
            </SignInButton>
          </Show>
        </ClerkLoaded>
      </div>
    </header>
  );
};
