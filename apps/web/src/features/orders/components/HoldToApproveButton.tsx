import { useId } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useHoldToConfirm } from "../use-hold-to-confirm";
import { playClick } from "@/lib/sound";

const holdMs = 1200;

interface HoldToApproveButtonProps {
  onApprove: () => void;
  disabled?: boolean;
}

/** Approve by holding for 1.2 seconds, with a bar that fills as you hold. Enter and Space work too. */
export function HoldToApproveButton({ onApprove, disabled = false }: HoldToApproveButtonProps) {
  const hintId = useId();
  const approveWithClick = () => {
    playClick();
    onApprove();
  };
  const { progress, isHolding, handlers } = useHoldToConfirm(holdMs, approveWithClick);

  return (
    <div className="space-y-1">
      <Button
        type="button"
        size="lg"
        disabled={disabled}
        aria-describedby={hintId}
        className="relative min-h-11 touch-none overflow-hidden rounded-control select-none"
        {...handlers}
      >
        <span
          aria-hidden
          className="absolute inset-0 origin-left bg-tulsi"
          style={{ transform: `scaleX(${progress})` }}
        />
        <span className="relative flex items-center gap-2">
          <Check aria-hidden />
          {isHolding ? "Keep holding" : "Hold to approve"}
        </span>
      </Button>
      <p id={hintId} className="text-sm text-ink-soft">
        Press and hold for a second to approve.
      </p>
    </div>
  );
}
