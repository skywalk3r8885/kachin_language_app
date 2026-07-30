import { AudioButton } from "@/components/audio-button";
import {
  ALPHABET_COUNT,
  ALPHABET_LETTERS,
  ALPHABET_SUBTITLE,
  ALPHABET_TITLE,
} from "@/lib/content/alphabet";

export const metadata = {
  title: "AǍEĒÈ — Kachin Language App",
};

export default function AlphabetPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold text-brand-text">{ALPHABET_TITLE}</h1>
        <p className="text-muted-foreground">
          {ALPHABET_SUBTITLE} — {ALPHABET_COUNT} letters in total.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {ALPHABET_LETTERS.map(({ letter, audio }) => (
          <div
            key={letter}
            className="flex flex-col items-center gap-2 rounded-2xl border-2 border-b-4 border-border bg-card p-4"
          >
            <span className="text-3xl font-bold text-brand-text">{letter}</span>
            <AudioButton src={audio} label={`Play ${letter}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
