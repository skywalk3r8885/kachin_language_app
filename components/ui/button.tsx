// Button component. All colours come from the palette tokens defined in
// app/globals.css, so every variant re-themes automatically when the palette
// changes. Add or edit variants in the buttonVariants cva below.

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-bold whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 depth-button active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 uppercase tracking-wide",
  {
    variants: {
      variant: {
        default:
          "bg-card text-muted-foreground border-border border-2 border-b-4 active:border-b-2 hover:bg-muted",
        /** Main brand action. */
        primary:
          "bg-brand text-brand-foreground hover:bg-brand/90 border-brand-dark border-b-4 active:border-b-0",
        primaryOutline:
          "bg-card text-brand-text border-brand/30 border-2 hover:bg-brand-soft",
        /** The "additional" colour — secondary emphasis. */
        secondary:
          "bg-info text-white hover:bg-info/90 border-info-dark border-b-4 active:border-b-0",
        secondaryOutline:
          "bg-card text-info-text border-info/30 border-2 hover:bg-info-soft",
        /** Right answer. */
        correct:
          "bg-correct text-white hover:bg-correct/90 border-correct-dark border-b-4 active:border-b-0",
        /** Wrong answer / destructive. */
        danger:
          "bg-wrong text-white hover:bg-wrong/90 border-wrong-dark border-b-4 active:border-b-0",
        dangerOutline:
          "bg-card text-wrong-text border-wrong/30 border-2 hover:bg-wrong-soft",
        /** Reward / XP / gold. */
        super:
          "bg-reward text-reward-foreground hover:bg-reward/90 border-reward-dark border-b-4 active:border-b-0",
        superOutline:
          "bg-card text-reward-text border-reward/40 border-2 hover:bg-reward-soft",
        ghost:
          "bg-transparent text-muted-foreground border-transparent border-0 hover:bg-muted",
        sidebar:
          "bg-transparent text-muted-foreground border-2 border-transparent hover:bg-muted transition-none",
        sidebarOutline:
          "bg-brand-soft text-brand-text border-brand/30 border-2 hover:bg-brand-soft/70 transition-none",
      },
      size: {
        default: "h-11 px-4 py-2",
        sm: "h-9 px-3",
        lg: "h-12 px-8",
        icon: "h-10 w-10",
        "icon-sm": "h-8 w-8",
        rounded: "h-11 w-11 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
