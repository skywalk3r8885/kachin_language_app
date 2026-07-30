"use client";

import Link from "next/link";
import { Heart } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { REFILL_COST_POINTS } from "@/lib/progress";

type ExitDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

/** "Wait, don't go!" — confirms before abandoning a lesson. */
export const ExitDialog = ({ open, onOpenChange, onConfirm }: ExitDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Wait, don&apos;t go!</DialogTitle>
        <DialogDescription>
          You&apos;re about to leave the lesson. Your progress in this lesson
          won&apos;t be saved.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button variant="primary" size="lg" onClick={() => onOpenChange(false)}>
          Keep learning
        </Button>
        <Button variant="dangerOutline" size="lg" onClick={onConfirm}>
          End session
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

type NoHeartsDialogProps = {
  open: boolean;
  points: number;
  onRefill: () => void;
  onExit: () => void;
};

/** Blocks the lesson when hearts run out. */
export const NoHeartsDialog = ({
  open,
  points,
  onRefill,
  onExit,
}: NoHeartsDialogProps) => {
  const canAfford = points >= REFILL_COST_POINTS;

  return (
    <Dialog open={open}>
      <DialogContent
        // No escape hatch: they have to choose refill or leave.
        onEscapeKeyDown={(event) => event.preventDefault()}
        onPointerDownOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <Heart className="h-12 w-12 fill-wrong text-wrong-text" />
          <DialogTitle>You ran out of hearts!</DialogTitle>
          <DialogDescription>
            Wait for hearts to refill on their own, or spend {REFILL_COST_POINTS}{" "}
            points to get them all back now.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="super"
            size="lg"
            onClick={onRefill}
            disabled={!canAfford}
          >
            {canAfford
              ? `Refill for ${REFILL_COST_POINTS} points`
              : `Need ${REFILL_COST_POINTS - points} more points`}
          </Button>
          <Button variant="primaryOutline" size="lg" asChild>
            <Link href="/learn" onClick={onExit}>
              Back to Learn
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
