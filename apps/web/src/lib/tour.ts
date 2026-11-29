/**
 * The product tour runs once after onboarding and again when Settings asks for it.
 * Screens mark the parts the tour points at with `tourTarget(...)`; the app shell runs the tour.
 */
const TOUR_KEY = "haalchaal.tour";
const TOUR_EVENT = "haalchaal:tour-requested";

/** Stable ids for the elements the tour highlights, in tour order. */
export const TOUR_TARGETS = {
  headline: "today-headline",
  dayBoard: "today-day-board",
  callNow: "today-call-now",
  alerts: "nav-alerts",
  orders: "nav-orders",
} as const;
export type TourTarget = (typeof TOUR_TARGETS)[keyof typeof TOUR_TARGETS];

/** Spread onto the element the tour should point at: <h1 {...tourTarget(TOUR_TARGETS.headline)}>. */
export const tourTarget = (target: TourTarget) => ({ "data-tour": target });

function write(value: "pending" | "seen"): void {
  try {
    window.localStorage.setItem(TOUR_KEY, value);
  } catch {
    // Blocked storage: the tour still runs now, it just cannot remember being seen.
  }
}

/** Asks the shell to run the tour on the next Today screen (after onboarding, or "Replay the tour"). */
export function requestTour(): void {
  write("pending");
  window.dispatchEvent(new Event(TOUR_EVENT));
}

/** True when a tour has been requested and not yet finished or skipped. */
export function isTourPending(): boolean {
  try {
    return window.localStorage.getItem(TOUR_KEY) === "pending";
  } catch {
    return false;
  }
}

/** Call when the reader finishes or skips the tour. */
export function markTourSeen(): void {
  write("seen");
}

/** Calls `listener` whenever a screen requests the tour. Returns an unsubscribe. */
export function onTourRequested(listener: () => void): () => void {
  window.addEventListener(TOUR_EVENT, listener);
  return () => window.removeEventListener(TOUR_EVENT, listener);
}
