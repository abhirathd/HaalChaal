import { motion, useMotionValue } from "motion/react";
import { useEffect, useState, type RefObject } from "react";

/**
 * A small "You" tag that follows the reader's pointer across the table, so the hero feels like a
 * screen shared with Maya. It never replaces the real cursor and ignores every click.
 */
export function YouTag({ containerRef }: { containerRef: RefObject<HTMLElement | null> }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [isInside, setIsInside] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const onMove = (event: PointerEvent) => {
      const frame = container.getBoundingClientRect();
      x.set(event.clientX - frame.left);
      y.set(event.clientY - frame.top);
      setIsInside(true);
    };
    const onLeave = () => setIsInside(false);
    container.addEventListener("pointermove", onMove);
    container.addEventListener("pointerleave", onLeave);
    return () => {
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
    };
  }, [containerRef, x, y]);

  return (
    <motion.span
      aria-hidden="true"
      style={{ x, y }}
      animate={{ opacity: isInside ? 1 : 0 }}
      transition={{ duration: 0.2 }}
      className="pointer-events-none absolute top-0 left-0 z-50"
    >
      <span className="mt-6 ml-4 block rounded-full bg-ink px-2.5 py-0.5 text-sm font-semibold text-paper">
        You
      </span>
    </motion.span>
  );
}
