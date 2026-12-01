import { describe, expect, it } from "vitest";
import { clockLabel, durationLabel, herDayLines, languageName } from "./landing-format";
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

  it("names languages in plain words", () => {
    expect(languageName("mr")).toBe("Marathi");
    expect(languageName("kn")).toBe("kn");
  });

  it("lists medicines and meals for the Today preview", () => {
    const lines = herDayLines(landingData.snapshot);
    expect(lines[0]).toBe("8:00 am  Metformin 500 mg, taken");
    expect(lines).toContain("Breakfast: poha, chai");
    expect(lines.at(-1)).toBe("8:00 pm  Metformin 500 mg, pending");
  });
});
