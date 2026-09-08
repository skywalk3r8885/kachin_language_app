import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";

import { ProgressProvider } from "@/lib/progress";
import { themeBootstrapScript } from "@/lib/theme";

import "./globals.css";

const font = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kachin Language App",
  description:
    "Learn Kachin (Jinghpaw) — lessons, vocabulary, the alphabet, and daily streaks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // afterSignOutUrl lives on the provider in Clerk 7 — the prop was removed
    // from <UserButton>.
    <ClerkProvider afterSignOutUrl="/">
      <html
        lang="en"
        className={`${font.variable} h-full antialiased`}
        // The bootstrap script below adds `dark` to this element before React
        // hydrates, so the server and client class lists differ by design.
        // Without this, React logs a hydration mismatch on every load.
        suppressHydrationWarning
      >
        <head>
          {/* Applies the saved theme and dark mode before first paint, so
              neither flashes the default first. */}
          <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
        </head>
        <body className="flex min-h-full flex-col">
          <ProgressProvider>{children}</ProgressProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
