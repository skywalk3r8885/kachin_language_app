import { notFound } from "next/navigation";

import { LessonRunner } from "@/components/lesson/lesson-runner";
import { LEVELS, getLesson } from "@/lib/content/lessons";

type Props = {
  params: Promise<{ lessonId: string }>;
};

export function generateStaticParams() {
  // Unpublished levels are 404s, so there's nothing to prerender for them.
  return LEVELS.filter((level) => level.published).flatMap((level) =>
    level.lessons.map((lesson) => ({ lessonId: lesson.id })),
  );
}

export async function generateMetadata({ params }: Props) {
  const { lessonId } = await params;
  const found = getLesson(lessonId);
  return {
    title: found ? `${found.lesson.title} — Kachin Language App` : "Lesson",
  };
}

export default async function LessonPage({ params }: Props) {
  const { lessonId } = await params;
  const found = getLesson(lessonId);

  // Unknown lesson, or one in a level that isn't open yet.
  if (!found || !found.level.published) notFound();

  return <LessonRunner lesson={found.lesson} levelId={found.level.id} />;
}
