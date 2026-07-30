import Link from "next/link";

import { VOCAB_TOPICS, VOCAB_WORD_COUNT } from "@/lib/content/vocabulary";

export const metadata = {
  title: "Vocabulary — Kachin Language App",
};

export default function VocabularyPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-foreground">Vocabulary</h1>
        <p className="text-muted-foreground">
          {VOCAB_WORD_COUNT} words across {VOCAB_TOPICS.length} topics. Pick one
          to start browsing.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {VOCAB_TOPICS.map((topic) => (
          <Link
            key={topic.id}
            href={`/vocabulary/${topic.id}`}
            className="flex flex-col gap-2 rounded-2xl border-2 border-b-4 border-border bg-card p-5 transition hover:border-brand/40 hover:bg-brand-soft/40"
          >
            <span className="text-3xl leading-9" aria-hidden="true">
              {topic.icon}
            </span>
            <h2 className="text-lg font-bold text-foreground">{topic.title}</h2>
            <p className="text-sm text-muted-foreground">
              {topic.words.length} {topic.words.length === 1 ? "word" : "words"}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
