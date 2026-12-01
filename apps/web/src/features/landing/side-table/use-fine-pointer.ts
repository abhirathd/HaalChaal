import { useSyncExternalStore } from "react";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(FINE_POINTER_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function hasFinePointer() {
  return window.matchMedia(FINE_POINTER_QUERY).matches;
}

/** True on a mouse or trackpad. Cursor effects mean nothing on a touch screen. */
export function useFinePointer(): boolean {
  return useSyncExternalStore(subscribe, hasFinePointer, () => false);
}
