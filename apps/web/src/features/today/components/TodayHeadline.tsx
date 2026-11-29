import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { TextEffect } from "@/components/ui/text-effect";
import { TOUR_TARGETS, tourTarget } from "@/lib/tour";

const headlineClass =
  "max-w-[28ch] font-display md:line-clamp-2 text-[1.75rem] leading-tight font-bold md:text-[2.25rem]";

// Module-level so the blur-in plays on the first load of the visit, not on every return to Today.
let hasPlayedHeadlineEffect = false;

/** The one sentence the page is about. It blurs in once, then stays still. */
export function TodayHeadline({ headline }: { headline: string }) {
  const prefersReducedMotion = useReducedMotion();
  const [shouldAnimate] = useState(() => !hasPlayedHeadlineEffect && !prefersReducedMotion);

  useEffect(() => {
    hasPlayedHeadlineEffect = true;
  }, []);

  return (
    <div {...tourTarget(TOUR_TARGETS.headline)}>
      {shouldAnimate ? (
        <TextEffect as="h1" preset="blur" per="line" className={headlineClass}>
          {headline}
        </TextEffect>
      ) : (
        <h1 className={headlineClass}>{headline}</h1>
      )}
    </div>
  );
}
