// Restyled to HaalChaal tokens from EasyUI.
"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { RotateCw, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { motionTransitions } from "../../lib/motion-tokens";

export interface GreetingItem {
  text: string;
  lang?: string;
}

export interface IntroLoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Multilingual greetings to cycle through (strings or { text, lang } objects) */
  greetings?: (string | GreetingItem)[];
  /** Callback fired when welcome sequence completes */
  onComplete?: () => void;
  /** Whether to render as fixed full-screen overlay or inline container */
  fullScreen?: boolean;
  /** Milliseconds per greeting cycle. Shortened so the whole intro stays under about 600ms. */
  intervalMs?: number;
  /** Show a thin progress line */
  showProgress?: boolean;
  /** Show language badge beside the greeting */
  showLangBadge?: boolean;
  /** Allow pressing ESC or clicking Skip button to bypass */
  allowSkip?: boolean;
  /** Speed multiplier (e.g. 1 = normal, 1.5 = fast) */
  speedMultiplier?: number;
}

const DEFAULT_GREETINGS: GreetingItem[] = [
  { text: "Hello", lang: "EN" },
  { text: "नमस्कार", lang: "HI" },
  { text: "Namaste", lang: "EN" },
];

/** The whole sequence may hold the screen for this long at most, so content is never kept waiting. */
const GREETING_BUDGET_MS = 400;
const FINAL_HOLD_MS = 100;
const EXIT_SECONDS = 0.15;

export const IntroLoader: React.FC<IntroLoaderProps> = ({
  greetings = DEFAULT_GREETINGS,
  onComplete,
  fullScreen = true,
  intervalMs = 240,
  showProgress = true,
  showLangBadge = true,
  allowSkip = true,
  speedMultiplier = 1,
  className,
  ...props
}) => {
  const normalizedGreetings: GreetingItem[] = greetings.map((g) =>
    typeof g === "string" ? { text: g } : g,
  );

  const [greetingIndex, setGreetingIndex] = useState(0);
  const [stage, setStage] = useState<"greeting" | "done">("greeting");
  const [cycleKey, setCycleKey] = useState(0);
  const reducedMotion = useReducedMotion();

  const adjustedInterval = Math.max(
    40,
    Math.min(
      Math.round(intervalMs / speedMultiplier),
      Math.floor(GREETING_BUDGET_MS / Math.max(1, normalizedGreetings.length)),
    ),
  );

  const handleFinish = useCallback(() => {
    setStage("done");
    onComplete?.();
  }, [onComplete]);

  // Greeting cycling effect (triggers on mount and every replay)
  useEffect(() => {
    if (stage !== "greeting") return;

    if (reducedMotion) {
      handleFinish();
      return;
    }

    setGreetingIndex(0);

    let finishTimeout: ReturnType<typeof setTimeout> | null = null;
    const interval = setInterval(() => {
      setGreetingIndex((prev) => {
        if (prev < normalizedGreetings.length - 1) {
          return prev + 1;
        } else {
          clearInterval(interval);
          finishTimeout = setTimeout(handleFinish, FINAL_HOLD_MS);
          return prev;
        }
      });
    }, adjustedInterval);

    return () => {
      clearInterval(interval);
      if (finishTimeout) clearTimeout(finishTimeout);
    };
  }, [cycleKey, stage, normalizedGreetings.length, adjustedInterval, reducedMotion, handleFinish]);

  // Keyboard shortcut listener (ESC to skip)
  useEffect(() => {
    if (!allowSkip || stage === "done") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleFinish();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [allowSkip, stage, handleFinish]);

  const replay = () => {
    setGreetingIndex(0);
    setStage("greeting");
    setCycleKey((prev) => prev + 1);
  };

  const currentGreeting = normalizedGreetings[greetingIndex] ??
    normalizedGreetings[0] ?? { text: "" };

  const progressPercent =
    stage === "greeting" ? ((greetingIndex + 1) / normalizedGreetings.length) * 100 : 100;

  return (
    <AnimatePresence mode="wait">
      {stage !== "done" && reducedMotion ? null : stage !== "done" ? (
        <motion.div
          key={`intro-overlay-${cycleKey}`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: EXIT_SECONDS, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-modal={fullScreen}
          aria-label="Welcome"
          className={
            fullScreen ? "fixed inset-0 z-[100] bg-wall" : "relative h-80 w-full bg-wall sm:h-96"
          }
        >
          <div
            className={cn(
              "flex h-full w-full flex-col items-center justify-center overflow-hidden text-ink select-none",
              className,
            )}
            {...props}
          >
            {/* Screen reader announcement */}
            <div className="sr-only" aria-live="polite" aria-atomic="true">
              {currentGreeting.text}
            </div>

            {allowSkip && (
              <button
                type="button"
                onClick={handleFinish}
                className="absolute top-4 right-4 z-20 flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-line bg-paper px-3 py-1.5 text-sm text-ink-soft transition-colors hover:border-neel hover:text-ink sm:top-6 sm:right-6"
                aria-label="Skip welcome"
              >
                <span>Skip</span>
                <kbd className="hidden rounded-[10px] border border-line bg-wall px-1.5 text-[13px] text-ink-soft sm:inline-block">
                  Esc
                </kbd>
                <X className="h-3.5 w-3.5 sm:hidden" aria-hidden="true" />
              </button>
            )}

            <div className="relative z-10 mx-auto flex max-w-lg flex-col items-center justify-center px-4 text-center">
              <motion.div
                key={`greeting-${greetingIndex}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.08 }}
                className="flex items-center justify-center text-center"
              >
                <span className="font-display text-3xl font-bold text-ink sm:text-4xl md:text-5xl">
                  {currentGreeting.text}
                </span>
              </motion.div>
            </div>

            {showProgress && (
              <div className="pointer-events-none absolute inset-x-8 bottom-6 h-[2px] overflow-hidden rounded-[10px] bg-line sm:inset-x-1/3 sm:bottom-8">
                <motion.div
                  className="h-full bg-neel"
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ ease: "easeOut", duration: 0.08 }}
                />
              </div>
            )}
          </div>
        </motion.div>
      ) : (
        !fullScreen && (
          /* Inline Demonstration Replay Button */
          <motion.div
            key="replay-state"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={motionTransitions.easeFast}
            className="flex h-80 w-full items-center justify-center sm:h-96"
          >
            <button
              type="button"
              onClick={replay}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-line bg-paper px-4 py-2.5 text-base font-medium text-ink transition-colors hover:border-neel"
              aria-label="Replay welcome"
            >
              <RotateCw className="h-4 w-4 text-ink-soft" aria-hidden="true" />
              <span>Replay</span>
            </button>
          </motion.div>
        )
      )}
    </AnimatePresence>
  );
};

export default IntroLoader;
