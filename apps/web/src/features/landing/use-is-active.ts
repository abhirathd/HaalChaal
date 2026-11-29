import { useInView } from "motion/react";
import { useEffect, useState, type RefObject } from "react";

/** True while the element is on screen and the browser tab is visible, so effects can pause. */
export function useIsActive(ref: RefObject<Element | null>): boolean {
  const isOnScreen = useInView(ref, { amount: 0.1 });
  const [isTabVisible, setIsTabVisible] = useState(() => !document.hidden);

  useEffect(() => {
    const onChange = () => setIsTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  return isOnScreen && isTabVisible;
}
