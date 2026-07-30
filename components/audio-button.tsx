"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";

import { playAudio } from "@/lib/audio";
import { cn } from "@/lib/utils";

type Props = {
  /** Full path under /public, e.g. "/audio/level_1_Greeting/shani.mp3". */
  src?: string;
  label?: string;
  className?: string;
  size?: "sm" | "md";
};

/**
 * Speaker button for a recording.
 *
 * It always renders and always responds to a click, whether or not the mp3
 * exists yet — a missing file is simply silent. Buttons that vanish based on
 * what's on disk make the UI shift around unpredictably while recordings are
 * still being made.
 */
export const AudioButton = ({
  src,
  label = "Play pronunciation",
  className,
  size = "md",
}: Props) => {
  const [pressed, setPressed] = useState(false);

  const handleClick = async (event: React.MouseEvent) => {
    // Sits inside clickable cards — don't trigger the card's own action.
    event.stopPropagation();
    setPressed(true);
    await playAudio(src ?? "");
    // Short visual pulse so a silent (not-yet-recorded) word still feels
    // like it responded to the tap.
    window.setTimeout(() => setPressed(false), 180);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border-2 border-info/30 bg-info-soft text-info-text transition hover:bg-info/20 focus-visible:ring-2 focus-visible:ring-info focus-visible:outline-none",
        size === "sm" ? "h-7 w-7" : "h-9 w-9",
        pressed && "scale-90 bg-info/30",
        className,
      )}
    >
      <Volume2 className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
    </button>
  );
};
