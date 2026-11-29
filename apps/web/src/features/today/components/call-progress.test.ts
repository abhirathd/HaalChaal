import { describe, expect, it } from "vitest";
import { endedMessage, isCallFinished, nextLevel, seededRandom, stageLabel } from "./call-progress";

describe("call progress", () => {
  it("stops polling only for finished calls", () => {
    expect(isCallFinished("queued")).toBe(false);
    expect(isCallFinished("in_progress")).toBe(false);
    expect(isCallFinished("completed")).toBe(true);
    expect(isCallFinished("no_answer")).toBe(true);
    expect(isCallFinished("dropped")).toBe(true);
  });

  it("names each stage in plain words", () => {
    expect(stageLabel("queued")).toBe("Dialling");
    expect(stageLabel("ringing")).toBe("Ringing");
    expect(stageLabel("in_progress")).toBe("On the call");
    expect(stageLabel("dropped")).toBe("Call ended");
  });

  it("says what happened and what comes next", () => {
    expect(endedMessage("completed", "Maya", "Aai", 151)).toBe(
      "Call ended after 2 min 31 s. Today's board is updated.",
    );
    expect(endedMessage("no_answer", "Maya", "Aai", 0)).toBe(
      "Aai did not pick up. Maya will try again in 30 minutes.",
    );
  });

  it("draws the same levels for the same call", () => {
    const first = seededRandom("call-1");
    const second = seededRandom("call-1");
    expect([first(), first()]).toEqual([second(), second()]);
  });

  it("keeps levels in range and louder while speaking", () => {
    const random = seededRandom("call-2");
    let speaking = 0.1;
    let quiet = 0.1;
    for (let step = 0; step < 200; step += 1) {
      speaking = nextLevel(speaking, random, true);
      quiet = nextLevel(quiet, random, false);
      expect(speaking).toBeGreaterThan(0);
      expect(speaking).toBeLessThanOrEqual(1);
    }
    expect(speaking).toBeGreaterThan(quiet);
  });
});
