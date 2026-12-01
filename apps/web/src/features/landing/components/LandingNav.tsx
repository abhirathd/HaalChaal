import { useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { ScrollProgressNav } from "@/components/ui/scroll-progress-nav";
import { cn } from "@/lib/utils";
import { NAV_SECTIONS } from "../landing-content";

/** Share of the first screen to scroll past before the section map appears. */
const SHOW_AFTER_SCREENS = 0.8;

/**
 * Section links with a progress line. It stays out of the way until the reader has left the side
 * table, so it never sits on top of the hero. Desktop only: phones scroll one column.
 */
export function LandingNav() {
  const { scrollY } = useScroll();
  const [isShown, setIsShown] = useState(false);

  useMotionValueEvent(scrollY, "change", (offset) => {
    setIsShown(offset > window.innerHeight * SHOW_AFTER_SCREENS);
  });

  return (
    <div
      aria-hidden={!isShown}
      inert={!isShown}
      className={cn(
        "transition-[opacity,translate] duration-300 ease-(--ease-settle) max-md:hidden",
        isShown ? "opacity-100" : "pointer-events-none -translate-y-2 opacity-0",
      )}
    >
      <ScrollProgressNav sections={NAV_SECTIONS} position="top-right" scrollThreshold={600} />
    </div>
  );
}
