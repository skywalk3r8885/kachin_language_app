import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { AudioButton } from "@/components/audio-button";
import { VOCAB_TOPICS, getVocabTopic } from "@/lib/content/vocabulary";

type Props = {
  params: Promise<{ topicId: string }>;
};

export function generateStaticParams() {
  return VOCAB_TOPICS.map((topic) => ({ topicId: topic.id }));
}

export default async function VocabularyTopicPage({ params }: Props) {
  const { topicId } = await params;
  const topic = getVocabTopic(topicId);

  if (!topic) notFound();

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/vocabulary"
        className="flex w-fit items-center gap-x-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        All topics
      </Link>

      <div className="flex items-center gap-x-3">
        <span className="text-4xl leading-10" aria-hidden="true">
          {topic.icon}
        </span>
        <h1 className="text-3xl font-bold text-foreground">{topic.title}</h1>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {topic.words.map((word) => (
          <div
            key={word.token}
            className="flex items-center gap-4 rounded-2xl border border-border bg-card depth-card p-4"
          >
            {word.image && (
              <div className="relative h-16 w-16 shrink-0">
                <Image
                  src={word.image}
                  alt={word.english}
                  fill
                  className="rounded-xl object-contain"
                />
              </div>
            )}

            <div className="flex flex-1 flex-col gap-0.5">
              <p className="text-lg font-bold text-brand-text">{word.display}</p>
              <p className="text-sm text-muted-foreground">{word.english}</p>
            </div>

            <AudioButton src={word.audio} label={`Play ${word.display}`} />
          </div>
        ))}
      </div>

      {topic.words.length === 0 && (
        <p className="text-muted-foreground">
          No words in this topic yet. They come from the matching Level 1 lesson
          in{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-sm">
            lib/content/level-1.ts
          </code>
          .
        </p>
      )}
    </div>
  );
}
