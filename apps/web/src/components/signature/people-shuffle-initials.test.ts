import { describe, expect, it } from "vitest";
import { initialsOf } from "./people-shuffle-initials";

describe("initialsOf", () => {
  it("uses first and last name", () => {
    expect(initialsOf("Meena Kulkarni")).toBe("MK");
    expect(initialsOf("Anil Kumar Rao")).toBe("AR");
  });

  it("handles one word and blanks", () => {
    expect(initialsOf("ravi")).toBe("R");
    expect(initialsOf("  ")).toBe("");
  });
});
