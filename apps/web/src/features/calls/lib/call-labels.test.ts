import { describe, expect, it } from "vitest";
import { callOutcome, callTypeLabel, formatOffset, languageName } from "./call-labels";

describe("call labels", () => {
  it("names call types in words", () => {
    expect(callTypeLabel("daily_checkin")).toBe("Daily check-in");
    expect(callTypeLabel("inbound")).toBe("She called");
  });

  it("gives every outcome a word", () => {
    expect(callOutcome("completed").label).toBe("Answered");
    expect(callOutcome("no_answer").label).toBe("No answer");
  });

  it("spells out language codes", () => {
    expect(languageName("mr")).toBe("Marathi");
    expect(languageName("hi")).toBe("Hindi");
  });

  it("formats offsets as minutes and seconds", () => {
    expect(formatOffset(0)).toBe("0:00");
    expect(formatOffset(75)).toBe("1:15");
  });
});
