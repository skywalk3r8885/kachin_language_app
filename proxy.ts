// Middleware (called "proxy" in Next.js 16). Decides which routes need a
// signed-in user.
//
// Two ways through: a real Clerk session, or a guest — someone who chose
// "Skip login", gave a name, and got a guest id cookie. See lib/guest.ts.

import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

import { GUEST_ID_COOKIE, isGuestId } from "@/lib/guest";

const isPublicRoute = createRouteMatcher([
  "/",
  "/welcome",
  "/sign-in(.*)",
  "/sign-up(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) return;

  // Guests get in without a Clerk session. Signing in still works normally
  // and takes precedence — this only removes the requirement.
  if (isGuestId(req.cookies.get(GUEST_ID_COOKIE)?.value)) return;

  await auth.protect();
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|mp3)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
