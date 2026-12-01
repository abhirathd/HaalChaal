import { AnimatePresence, motion } from "motion/react";
import { useEffect, useLayoutEffect, useState, type RefObject } from "react";
import { cn } from "@/lib/utils";
import { isTourQuiet, MAYA_TOUR, tourStepAt, type TourTargetId } from "./maya-tour";

const TICK_MS = 200;
/** Width the speech bubble needs to open to the right. */
const BUBBLE_ROOM = 270;

interface Point {
  x: number;
  y: number;
  /** The speech bubble opens towards the middle of the page. */
  bubbleOnLeft: boolean;
}

interface MayaGuideProps {
  containerRef: RefObject<HTMLElement | null>;
  getTarget: (id: TourTargetId) => HTMLElement | null;
}

/** Where Maya's pointer rests on a target, in the container's coordinates. */
function pointOn(target: HTMLElement, container: HTMLElement, isHeadline: boolean): Point {
  const box = target.getBoundingClientRect();
  const frame = container.getBoundingClientRect();
  if (isHeadline) {
    // Beside the headline, never over it: the bubble opens into the empty space on the right.
    return {
      x: box.right + 4 - frame.left,
      y: box.top + box.height * 0.2 - frame.top,
      bubbleOnLeft: false,
    };
  }
  const x = box.left + box.width * 0.62 - frame.left;
  const y = box.top + box.height * 0.58 - frame.top;
  return { x, y, bubbleOnLeft: x > frame.width * 0.55 || x + BUBBLE_ROOM > frame.width };
}

/**
 * Maya's pointer, as if she were sharing the screen: it walks around the table once, saying one
 * short line at each stop, then goes quiet beside the phone. Decorative; everything it says is
 * also on the page.
 */
export function MayaGuide({ containerRef, getTarget }: MayaGuideProps) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [point, setPoint] = useState<Point | null>(null);
  const stepIndex = tourStepAt(elapsedMs, MAYA_TOUR.length);
  const isQuiet = isTourQuiet(elapsedMs, MAYA_TOUR.length);
  const step = stepIndex >= 0 ? MAYA_TOUR[stepIndex] : undefined;

  useEffect(() => {
    if (isQuiet) return;
    const timer = window.setInterval(() => setElapsedMs((current) => current + TICK_MS), TICK_MS);
    return () => window.clearInterval(timer);
  }, [isQuiet]);

  useLayoutEffect(() => {
    if (!step) return;
    const measure = () => {
      const container = containerRef.current;
      const target = getTarget(step.target);
      if (!container || !target) return;
      setPoint(pointOn(target, container, step.target === "headline"));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [step, containerRef, getTarget]);

  if (!point || !step) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-40"
      initial={{ x: point.x + 220, y: point.y - 80, opacity: 0 }}
      animate={{ x: point.x, y: point.y, opacity: 1 }}
      transition={{ type: "spring", stiffness: 55, damping: 14, mass: 1.1 }}
    >
      <svg width="22" height="24" viewBox="0 0 22 24" className="drop-shadow-sm">
        <path
          d="M2 2 L19 12 L11 13.5 L7 22Z"
          className="fill-neel stroke-paper"
          strokeWidth={2}
          strokeLinejoin="round"
        />
      </svg>
      <span className="absolute top-5 left-4 rounded-full bg-neel px-2.5 py-0.5 text-sm font-semibold text-primary-foreground">
        Maya
      </span>
      <AnimatePresence mode="wait">
        {isQuiet ? null : (
          <motion.p
            key={stepIndex}
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className={cn(
              "absolute top-12 w-max max-w-[15rem] rounded-card border border-line bg-paper px-4 py-2.5 font-hand text-[1.05rem] leading-snug text-ink shadow-[0_14px_30px_-16px_color-mix(in_oklab,var(--ink)_50%,transparent)]",
              point.bubbleOnLeft ? "right-2 rounded-tr-sm" : "left-4 rounded-tl-sm",
            )}
          >
            {step.says}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
