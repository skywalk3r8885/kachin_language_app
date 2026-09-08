"use client";

import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { Loader } from "lucide-react";

import { ChallengeFooter, type ChallengeStatus } from "./challenge-footer";
import { CompleteStage } from "./complete-stage";
import { ExitDialog, NoHeartsDialog } from "./lesson-dialogs";
import { LessonHeader } from "./lesson-header";
import { TeachStage } from "./teach-stage";
import { ArrangeWords } from "./challenges/arrange-words";
import { BuildSentence } from "./challenges/build-sentence";
import { MatchMeaning } from "./challenges/match-meaning";
import { TypeSentence } from "./challenges/type-sentence";
import { FillBlank } from "./challenges/fill-blank";
import { ImageChoice } from "./challenges/image-choice";
import { ListenChoice } from "./challenges/listen-choice";
import { Spell } from "./challenges/spell";

import { playCompleteSound, playCorrectSound, playWrongSound } from "@/lib/audio";
import {
  getLessonPhrases,
  getTeachPhrases,
  resolveLessonToken,
} from "@/lib/content/lessons";
import { POINTS_PER_CORRECT, useProgress } from "@/lib/progress";
import type { Lesson } from "@/lib/content/types";
import type { ResolvedPhrase } from "@/lib/content/phrase";

type Phase = "teach" | "challenge" | "complete";

type Props = {
  lesson: Lesson;
};

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Runs one lesson: teaching pages, then each challenge in turn, then the
 * summary.
 *
 * To add a challenge type: add it to lib/content/types.ts, write its
 * component, and add a case below. Nothing else changes.
 */
export const LessonRunner = ({ lesson }: Props) => {
  const router = useRouter();
  const { progress, loaded, loseHeart, awardPoints, finishLesson, refillHearts } =
    useProgress();

  const [phase, setPhase] = useState<Phase>(
    lesson.teach.length > 0 ? "teach" : "challenge",
  );
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [status, setStatus] = useState<ChallengeStatus>("idle");
  const [pointsEarned, setPointsEarned] = useState(0);
  const [showExit, setShowExit] = useState(false);

  /** Every phrase this lesson can show, keyed by token. */
  const phrases = useMemo(() => getLessonPhrases(lesson), [lesson]);

  /**
   * Teaching order. Level 2 shuffles its sentences so a retake doesn't start
   * with the same one. Computed once per attempt.
   */
  const [teachPhrases] = useState<ResolvedPhrase[]>(() => {
    const items = getTeachPhrases(lesson);
    return lesson.teachShuffle ? shuffle(items) : items;
  });

  const challenge = lesson.challenges[challengeIndex];
  const isLast = challengeIndex === lesson.challenges.length - 1;
  const outOfHearts = loaded && progress.hearts <= 0 && phase !== "complete";

  const handleCorrect = useCallback(() => {
    playCorrectSound();
    awardPoints(POINTS_PER_CORRECT);
    setPointsEarned((current) => current + POINTS_PER_CORRECT);
    setStatus("correct");
  }, [awardPoints]);

  const handleWrong = useCallback(() => {
    playWrongSound();
    loseHeart();
    setStatus("wrong");
  }, [loseHeart]);

  const handleContinue = useCallback(() => {
    if (isLast) {
      finishLesson(lesson.id);
      playCompleteSound();
      setPhase("complete");
      return;
    }

    setChallengeIndex((current) => current + 1);
    setStatus("idle");
  }, [isLast, finishLesson, lesson.id]);

  if (!loaded) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (phase === "complete") {
    return (
      <CompleteStage
        lessonTitle={lesson.title}
        pointsEarned={pointsEarned}
        heartsLeft={progress.hearts}
      />
    );
  }

  const totalSteps = Math.max(1, lesson.challenges.length);
  const progressValue =
    phase === "teach"
      ? 0
      : (challengeIndex + (status === "correct" ? 1 : 0)) / totalSteps;

  /** Look up a challenge's phrases, skipping any token that doesn't resolve. */
  const lookup = (tokens: string[]) =>
    tokens.map((token) => phrases.get(token)).filter(Boolean) as ResolvedPhrase[];

  /** Resolve a token even when it isn't in the lesson's registry. */
  const resolve = (token: string) => resolveLessonToken(lesson, phrases, token);

  return (
    <>
      <LessonHeader
        hearts={progress.hearts}
        progress={progressValue}
        onExit={() => setShowExit(true)}
      />

      <div className="mx-auto w-full max-w-[1000px] px-4 pt-6 pb-40 lg:px-6">
        {phase === "teach" ? (
          <TeachStage
            title={lesson.title}
            description={lesson.description}
            phrases={teachPhrases}
            pageSize={lesson.teachPageSize}
            onDone={() => setPhase("challenge")}
          />
        ) : (
          // Keyed by challenge id so each question starts with clean state.
          <div key={challenge.id}>
            {challenge.type === "IMAGE_CHOICE" && (
              <ImageChoice
                question={challenge.question}
                pool={lookup(challenge.pool)}
                onCorrect={handleCorrect}
                onWrong={handleWrong}
                locked={status === "correct"}
              />
            )}

            {challenge.type === "LISTEN_CHOICE" && (
              <ListenChoice
                question={challenge.question}
                pool={lookup(challenge.pool)}
                onCorrect={handleCorrect}
                onWrong={handleWrong}
                locked={status === "correct"}
              />
            )}

            {challenge.type === "SPELL" && phrases.has(challenge.target) && (
              <Spell
                target={phrases.get(challenge.target)!}
                chunks={challenge.chunks}
                onCorrect={handleCorrect}
                onWrong={handleWrong}
                locked={status === "correct"}
              />
            )}

            {challenge.type === "FILL_BLANK" && (
              <FillBlank
                sentence={challenge.sentence}
                options={challenge.options}
                answers={challenge.answers}
                target={challenge.target ? phrases.get(challenge.target) : undefined}
                onCorrect={handleCorrect}
                onWrong={handleWrong}
                locked={status === "correct"}
              />
            )}

            {challenge.type === "MATCH_MEANING" && (
              <MatchMeaning
                question={challenge.question}
                options={lookup(challenge.options)}
                answerToken={challenge.answer}
                onCorrect={handleCorrect}
                onWrong={handleWrong}
                locked={status === "correct"}
              />
            )}

            {challenge.type === "BUILD_SENTENCE" && (
              <BuildSentence
                target={resolve(challenge.target)}
                words={challenge.words}
                onCorrect={handleCorrect}
                onWrong={handleWrong}
                locked={status === "correct"}
              />
            )}

            {challenge.type === "TYPE_SENTENCE" && (
              <TypeSentence
                prompt={challenge.prompt}
                sentences={challenge.answer.map(resolve)}
                onCorrect={handleCorrect}
                locked={status === "correct"}
              />
            )}

            {challenge.type === "ARRANGE_WORDS" && (
              <ArrangeWords
                words={challenge.words}
                answers={challenge.answers}
                onCorrect={handleCorrect}
                onWrong={handleWrong}
                locked={status === "correct"}
              />
            )}
          </div>
        )}
      </div>

      {phase === "challenge" && (
        <ChallengeFooter
          status={status}
          onContinue={handleContinue}
          continueLabel={isLast ? "Finish" : "Continue"}
        />
      )}

      <ExitDialog
        open={showExit}
        onOpenChange={setShowExit}
        onConfirm={() => router.push("/learn")}
      />

      <NoHeartsDialog
        open={outOfHearts}
        points={progress.points}
        onRefill={() => refillHearts()}
        onExit={() => setShowExit(false)}
      />
    </>
  );
};
