import { describe, expect, it } from "vitest";
import { voiceLevels } from "./voice-levels";

describe("voiceLevels", () => {
  it("returns one level per bar, all between 0.25 and 1", () => {
    const levels = voiceLevels(24);
    expect(levels).toHaveLength(24);
    for (const level of levels) {
      expect(level).toBeGreaterThanOrEqual(0.25);
      expect(level).toBeLessThanOrEqual(1);
    }
  });

  it("is stable between calls", () => {
    expect(voiceLevels(12)).toEqual(voiceLevels(12));
  });

  it("is not flat", () => {
    expect(new Set(voiceLevels(24)).size).toBeGreaterThan(8);
  });
});
