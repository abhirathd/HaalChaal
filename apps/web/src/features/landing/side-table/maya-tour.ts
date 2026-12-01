import type { TableObjectId } from "./table-objects";

export type TourTargetId = TableObjectId | "headline";

export interface TourStep {
  target: TourTargetId;
  says: string;
}

/** Maya's short walk around the table: what she asks about, in the order she asks it. */
export const MAYA_TOUR: TourStep[] = [
  { target: "headline", says: "Namaskar, I'm Maya. I call Aai every morning at 8:05." },
  { target: "pills", says: "Tablets first. Both taken today." },
  { target: "chai", says: "Then breakfast. Poha, chai and one rasgulla." },
  { target: "photo", says: "Some days she tells me a story. I keep it for the family." },
  { target: "diya", says: "Light the diya to see Rohan's evening." },
  { target: "phone", says: "Or press the phone to hear this morning's call." },
];

export const TOUR_START_DELAY_MS = 2200;
export const TOUR_STEP_MS = 3600;
/** How long the last line stays before Maya goes quiet. */
export const TOUR_LAST_LINE_MS = 6000;

/** Which step is showing `elapsedMs` after the tour starts; -1 before it starts. */
export function tourStepAt(elapsedMs: number, stepCount: number): number {
  if (elapsedMs < TOUR_START_DELAY_MS) return -1;
  const step = Math.floor((elapsedMs - TOUR_START_DELAY_MS) / TOUR_STEP_MS);
  return Math.min(step, stepCount - 1);
}

/** True once the last line has been on screen long enough. */
export function isTourQuiet(elapsedMs: number, stepCount: number): boolean {
  const lastLineStartsAt = TOUR_START_DELAY_MS + (stepCount - 1) * TOUR_STEP_MS;
  return elapsedMs >= lastLineStartsAt + TOUR_LAST_LINE_MS;
}
