import Lenis from "lenis";
import { useEffect } from "react";

/**
 * Lenis smooth scrolling for the landing page only, on a mouse or trackpad. Off under reduced
 * motion; touch screens keep their native scroll. Anchor links glide to their section.
 */
export function useSmoothScroll(isEnabled: boolean): void {
  useEffect(() => {
    if (!isEnabled) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.1 });
    return () => lenis.destroy();
  }, [isEnabled]);
}
