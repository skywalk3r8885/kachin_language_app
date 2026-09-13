"use client";

import Image from "next/image";
import Link from "next/link";

import { JadeGem } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { FEEDBACK_URL } from "@/lib/feedback";

type Props = {
  lessonTitle: string;
  pointsEarned: number;
  heartsLeft: number;
};

export const CompleteStage = ({ lessonTitle, pointsEarned, heartsLeft }: Props) => (
  <div className="flex flex-col items-center gap-8 py-10 text-center">
    <Image src="/mascot.png" alt="" width={120} height={120} priority />

    <div className="flex flex-col gap-2">
      <h1 className="text-3xl font-bold text-brand-text lg:text-4xl">Lesson complete!</h1>
      <p className="text-lg text-muted-foreground">{lessonTitle}</p>
    </div>

    <div className="flex items-center gap-4">
      <div className="flex min-w-[140px] flex-col items-center gap-1 rounded-2xl border-2 border-b-4 border-reward bg-reward-soft p-4">
        <JadeGem className="h-8 w-8" />
        <p className="text-2xl font-bold text-reward-text">+{pointsEarned}</p>
        <p className="text-xs font-semibold tracking-wide text-reward-text/80 uppercase">
          Points earned
        </p>
      </div>

      <div className="flex min-w-[140px] flex-col items-center gap-1 rounded-2xl border-2 border-b-4 border-wrong bg-wrong-soft p-4">
        <span className="text-3xl leading-8">❤️</span>
        <p className="text-2xl font-bold text-wrong-text">{heartsLeft}</p>
        <p className="text-xs font-semibold tracking-wide text-wrong-text/70 uppercase">
          Hearts left
        </p>
      </div>
    </div>

    <Button size="lg" variant="primary" asChild className="w-full max-w-[360px]">
      <Link href="/learn">Back to lessons</Link>
    </Button>

    {/* Right after finishing is when the lesson is freshest in their mind. */}
    <a
      href={FEEDBACK_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="text-sm font-semibold text-muted-foreground underline underline-offset-4 hover:text-foreground"
    >
      How was this lesson? Send us feedback
    </a>
  </div>
);
