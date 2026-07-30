import { cn } from "@/lib/utils";

type IconProps = {
  className?: string;
};

/**
 * Jade gem — the app's currency/reward mark, replacing the usual blue diamond.
 * Uses the palette's reward colour for the sparkle so it stays on-theme.
 */
export const JadeGem = ({ className }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={cn("h-6 w-6", className)}
  >
    <path d="M7 2h10l5 7-10 13L2 9z" fill="#2E7D32" />
    <path d="M7 2h10l5 7H2z" fill="#43A047" />
    <path d="M7 2h5v7H2z" fill="#66BB6A" />
    <path d="M12 9h10L12 22z" fill="#1B5E20" />
    <path d="M2 9h10v13z" fill="#2E7D32" />
    <path d="M9 3.6L7.6 7.4 4 8.2" stroke="#A5D6A7" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

/** Heart used for the lesses/lives counter. */
export const HeartIcon = ({
  className,
  empty = false,
}: IconProps & { empty?: boolean }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={cn("h-6 w-6", className)}
  >
    <path
      d="M12 21s-8-4.9-8-10.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 3.6C20 16.1 12 21 12 21z"
      className={empty ? "fill-muted-foreground/40" : "fill-wrong"}
    />
  </svg>
);
