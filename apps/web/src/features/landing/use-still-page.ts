import { useReducedMotion } from "motion/react";
import { useSyncExternalStore } from "react";

const PHONE_QUERY = "(max-width: 640px)";

function subscribeToPhoneWidth(onChange: () => void) {
  const query = window.matchMedia(PHONE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function isPhoneWidth() {
  return window.matchMedia(PHONE_QUERY).matches;
}

/** True when heavy effects should stay off: reduced motion is on, or the screen is a phone. */
export function useStillPage(): boolean {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const isPhone = useSyncExternalStore(subscribeToPhoneWidth, isPhoneWidth, () => false);
  return prefersReducedMotion || isPhone;
}
