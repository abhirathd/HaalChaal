import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import type { DotTone } from "./DotTracker";

const DOT_COUNT = 100;
const RIPPLE_SECONDS = 0.55;

const TONE_CLASS: Record<DotTone, string> = {
  neel: "bg-neel",
  tulsi: "bg-tulsi",
  haldi: "bg-haldi",
  sindoor: "bg-sindoor",
};

interface DotTrackerPercentGridProps {
  value: number;
  tone: DotTone;
  shouldRipple: boolean;
}

/** 10x10 dots; filled ones ripple in reading order unless the reader prefers reduced motion. */
export function DotTrackerPercentGrid({ value, tone, shouldRipple }: DotTrackerPercentGridProps) {
  const filledCount = Math.min(DOT_COUNT, Math.max(0, Math.round(value)));
  return (
    <div className="grid w-fit grid-cols-10 gap-1.5 sm:gap-2" aria-hidden="true">
      {Array.from({ length: DOT_COUNT }, (_, index) => {
        const isFilled = index < filledCount;
        const dotClass = cn(
          "size-2.5 rounded-full sm:size-3",
          isFilled ? TONE_CLASS[tone] : "bg-line",
        );
        if (!isFilled || !shouldRipple) return <span key={index} className={dotClass} />;
        return (
          <motion.span
            key={index}
            className={dotClass}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 320,
              damping: 18,
              delay: (index / DOT_COUNT) * RIPPLE_SECONDS,
            }}
          />
        );
      })}
    </div>
  );
}
