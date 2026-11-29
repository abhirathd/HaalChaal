import { motion, useReducedMotion } from "motion/react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { voiceLevels } from "../voice-levels";

interface VoiceBarsProps {
  /** Bars move only while someone is speaking and the section is on screen. */
  isSpeaking: boolean;
  barCount?: number;
  className?: string;
}

/** A small bar visualizer for Maya's voice. Decorative: the words are always shown beside it. */
export function VoiceBars({ isSpeaking, barCount = 28, className }: VoiceBarsProps) {
  const prefersReducedMotion = useReducedMotion();
  const levels = useMemo(() => voiceLevels(barCount), [barCount]);
  const isMoving = isSpeaking && !prefersReducedMotion;

  return (
    <div aria-hidden="true" className={cn("flex h-16 items-center gap-[3px] text-neel", className)}>
      {levels.map((level, index) => (
        <motion.span
          key={index}
          className="h-full w-[3px] flex-1 origin-center rounded-full bg-current"
          initial={{ scaleY: level }}
          animate={
            isMoving
              ? { scaleY: [level, Math.max(0.15, 1.05 - level), level * 0.7 + 0.2, level] }
              : { scaleY: level }
          }
          transition={
            isMoving
              ? {
                  duration: 0.9 + (index % 5) * 0.17,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: (index % 7) * 0.05,
                }
              : { duration: 0.3 }
          }
        />
      ))}
    </div>
  );
}
