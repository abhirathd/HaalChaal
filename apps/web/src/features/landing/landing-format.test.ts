import { describe, expect, it } from "vitest";
import {
  clockLabel,
  durationLabel,
  herDayLines,
  languageName,
  revealedTurnCount,
  speakerName,
} from "./landing-format";
import { landingData } from "./landing-data";

describe("landing format", () => {
  it("writes clock times the way a family says them", () => {
    expect(clockLabel("08:00")).toBe("8:00 am");
    expect(clockLabel("20:00")).toBe("8:00 pm");
    expect(clockLabel("12:30")).toBe("12:30 pm");
    expect(clockLabel("00:05")).toBe("12:05 am");
  });

  it("writes a call length in minutes and seconds", () => {
    expect(durationLabel(412)).toBe("6 min 52 s");
  });

  it("names languages and speakers in plain words", () => {
    expect(languageName("mr")).toBe("Marathi");
    expect(languageName("kn")).toBe("kn");
    expect(speakerName("assistant", "Maya", "Aai")).toBe("Maya");
    expect(speakerName("parent", "Maya", "Aai")).toBe("Aai");
  });

  it("reveals the first turn at once and never more than the total", () => {
    expect(revealedTurnCount(0, 1500, 8)).toBe(1);
    expect(revealedTurnCount(1499, 1500, 8)).toBe(1);
    expect(revealedTurnCount(3000, 1500, 8)).toBe(3);
    expect(revealedTurnCount(99_000, 1500, 8)).toBe(8);
  });

  it("lists medicines and meals for the Today preview", () => {
    const lines = herDayLines(landingData.snapshot);
    expect(lines[0]).toBe("8:00 am  Metformin 500 mg, taken");
    expect(lines).toContain("Breakfast: poha, chai");
    expect(lines.at(-1)).toBe("8:00 pm  Metformin 500 mg, pending");
  });
});
