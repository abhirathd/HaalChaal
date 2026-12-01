import { describe, expect, it } from "vitest";
import { isTourQuiet, TOUR_START_DELAY_MS, TOUR_STEP_MS, tourStepAt } from "./maya-tour";

describe("tourStepAt", () => {
  it("shows nothing before the tour starts", () => {
    expect(tourStepAt(TOUR_START_DELAY_MS - 1, 6)).toBe(-1);
  });

  it("moves one step per interval", () => {
    expect(tourStepAt(TOUR_START_DELAY_MS, 6)).toBe(0);
    expect(tourStepAt(TOUR_START_DELAY_MS + TOUR_STEP_MS * 2 + 10, 6)).toBe(2);
  });

  it("stays on the last step", () => {
    expect(tourStepAt(TOUR_START_DELAY_MS + TOUR_STEP_MS * 40, 6)).toBe(5);
  });
});

describe("isTourQuiet", () => {
  it("is false while the last line is still fresh", () => {
    expect(isTourQuiet(TOUR_START_DELAY_MS + TOUR_STEP_MS * 5, 6)).toBe(false);
  });

  it("is true long after the last line", () => {
    expect(isTourQuiet(TOUR_START_DELAY_MS + TOUR_STEP_MS * 5 + 60_000, 6)).toBe(true);
  });
});
