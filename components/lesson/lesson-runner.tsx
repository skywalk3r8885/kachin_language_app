"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

import {
  playCompleteSound,
  playCorrectSound,
  playWrongSound,
  stopAudio,
} from "@/lib/audio";
import {
  getLessonPhrases,
  getTeachPhrases,
  resolveLessonToken,
} from "@/lib/content/lessons";
import {
  recordLessonComplete,
  recordLessonStart,
} from "@/lib/progress/metrics-actions";
import { POINTS_PER_CORRECT, useProgress } from "@/lib/progress";
import type { Lesson, LevelId } from "@/lib/content/types";
import type { ResolvedPhrase } from "@/lib/content/phrase";

type Phase = "teach" | "challenge" | "complete";

type Props = {
  lesson: Lesson;
  levelId: LevelId;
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
 * Two things vary by level:
 *
 *  - HEARTS. Levels 1-2 cost a heart every SECOND wrong answer, so a first
 *    slip is free while learners are still meeting the words. Levels 3-4 cost
 *    a heart per wrong answer.
 *
 *  - RETRIES. Levels 1-2 make them keep trying until it's right. Levels 3-4
 *    show the answer, move on, and put the question back in the queue — the
 *    lesson only ends once every question has been answered correctly, so a
 *    missed one always comes round again.
 */
export const LessonRunner = ({ lesson, levelId }: Props) => {
  const router = useRouter();
  const { progress, loaded, loseHeart, awardPoints, finishLesson, refillHearts } =
    useProgress();

  /** Levels 3-4 reveal the answer and requeue instead of allowing retries. */
  const strict = levelId >= 3;

  const [phase, setPhase] = useState<Phase>(
    lesson.teach.length > 0 ? "teach" : "challenge",
  );

  /** Indices still to get right, in order. A miss goes to the back. */
  const [queue, setQueue] = useState<number[]>(() =>
    lesson.challenges.map((_, index) => index),
  );
  /** How many have been answered correctly — drives the progress bar. */
  const [solvedCount, setSolvedCount] = useState(0);
  const [status, setStatus] = useState<ChallengeStatus>("idle");
  const [revealed, setRevealed] = useState(false);
  const [pointsEarned, setPointsEarned] = useState(0);
  const [showExit, setShowExit] = useState(false);
  /**
   * Wrong answers since the last heart was taken (Levels 1-2).
   *
   * A ref, not state: nothing renders from it, and counting it inside a state
   * updater cost two hearts per miss — React runs updaters twice in
   * development to prove they're pure, and taking a heart is a side effect.
   */
  const missStreak = useRef(0);
  /** Bumped on every question change so components remount with clean state. */
  const [attempt, setAttempt] = useState(0);

  /**
   * This attempt, for the metrics table. Created once on mount and reported
   * immediately, so an abandoned lesson still leaves a record — that's what
   * makes the completion rate a rate rather than a count.
   */
  const [tracking] = useState(() => ({
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : String(Date.now()),
    startedAt: Date.now(),
  }));

  useEffect(() => {
    void recordLessonStart(tracking.id, lesson.id, levelId);
  }, [tracking.id, lesson.id, levelId]);

  const phrases = useMemo(() => getLessonPhrases(lesson), [lesson]);

  const [teachPhrases] = useState<ResolvedPhrase[]>(() => {
    const items = getTeachPhrases(lesson);
    return lesson.teachShuffle ? shuffle(items) : items;
  });

  const challengeIndex = queue[0];
  const challenge = lesson.challenges[challengeIndex];
  const outOfHearts = loaded && progress.hearts <= 0 && phase !== "complete";

  const handleCorrect = useCallback(() => {
    playCorrectSound();
    awardPoints(POINTS_PER_CORRECT);
    setPointsEarned((current) => current + POINTS_PER_CORRECT);
    setStatus("correct");
  }, [awardPoints]);

  const handleWrong = useCallback(() => {
    playWrongSound();

    if (strict) {
      loseHeart();
      setRevealed(true);
    } else {
      // Two misses per heart: the first is free.
      missStreak.current += 1;
      if (missStreak.current >= 2) {
        missStreak.current = 0;
        loseHeart();
      }
    }

    setStatus("wrong");
  }, [strict, loseHeart]);

  const handleContinue = useCallback(() => {
    // Never let the last question keep talking over the next one.
    stopAudio();

    const gotItRight = status === "correct";
    const [head, ...rest] = queue;
    // Right: it's done. Wrong (Levels 3-4 only get here): try again later, so
    // the lesson can't end until every question has been answered correctly.
    const nextQueue = gotItRight ? rest : [...rest, head];

    if (gotItRight) setSolvedCount((current) => current + 1);

    if (nextQueue.length === 0) {
      finishLesson(lesson.id);
      void recordLessonComplete(tracking.id, Date.now() - tracking.startedAt);
      playCompleteSound();
      setPhase("complete");
      return;
    }

    setQueue(nextQueue);
    setStatus("idle");
    setRevealed(false);
    setAttempt((current) => current + 1);
  }, [status, queue, finishLesson, lesson.id, tracking]);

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
    phase === "teach" ? 0 : Math.min(1, solvedCount / totalSteps);

  const lookup = (tokens: string[]) =>
    tokens.map((token) => phrases.get(token)).filter(Boolean) as ResolvedPhrase[];

  const resolve = (token: string) => resolveLessonToken(lesson, phrases, token);

  /** A typing answer is a list of lines; a line may hold several recordings. */
  const resolveLines = (answer: (string | string[])[]) =>
    answer.map((line) => (Array.isArray(line) ? line : [line]).map(resolve));

  const locked = status === "correct" || revealed;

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
          // Keyed by attempt as well as id, so a requeued question starts fresh.
          <div key={`${challenge.id}-${attempt}`}>
            {challenge.type === "IMAGE_CHOICE" && (
              <ImageChoice
                question={challenge.question}
                pool={lookup(challenge.pool)}
                onCorrect={handleCorrect}
                onWrong={handleWrong}
                locked={locked}
              />
            )}

            {challenge.type === "LISTEN_CHOICE" && (
              <ListenChoice
                question={challenge.question}
                pool={lookup(challenge.pool)}
                onCorrect={handleCorrect}
                onWrong={handleWrong}
                locked={locked}
              />
            )}

            {challenge.type === "SPELL" && phrases.has(challenge.target) && (
              <Spell
                target={phrases.get(challenge.target)!}
                chunks={challenge.chunks}
                onCorrect={handleCorrect}
                onWrong={handleWrong}
                locked={locked}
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
                locked={locked}
              />
            )}

            {challenge.type === "MATCH_MEANING" && (
              <MatchMeaning
                question={challenge.question}
                options={lookup(challenge.options)}
                answerToken={challenge.answer}
                onCorrect={handleCorrect}
                onWrong={handleWrong}
                locked={locked}
                revealed={revealed}
              />
            )}

            {challenge.type === "BUILD_SENTENCE" && (
              <BuildSentence
                target={resolve(challenge.target)}
                words={challenge.words}
                onCorrect={handleCorrect}
                onWrong={handleWrong}
                locked={locked}
                revealed={revealed}
              />
            )}

            {challenge.type === "TYPE_SENTENCE" && (
              <TypeSentence
                prompt={challenge.prompt}
                lines={resolveLines(challenge.answer)}
                onCorrect={handleCorrect}
                onWrong={handleWrong}
                locked={locked}
                revealed={revealed}
              />
            )}

            {challenge.type === "ARRANGE_WORDS" && (
              <ArrangeWords
                words={challenge.words}
                answers={challenge.answers}
                target={challenge.target ? resolve(challenge.target) : undefined}
                english={challenge.english}
                onCorrect={handleCorrect}
                onWrong={handleWrong}
                locked={locked}
              />
            )}
          </div>
        )}
      </div>

      {phase === "challenge" && (
        <ChallengeFooter
          status={status}
          onContinue={handleContinue}
          continueLabel={queue.length === 1 ? "Finish" : "Continue"}
          allowContinueWhenWrong={strict}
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
