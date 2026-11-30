import { describe, expect, it } from "vitest";
import { indiaDateOf } from "./call-date";

describe("indiaDateOf", () => {
  it("uses the India calendar day, not the UTC one", () => {
    expect(indiaDateOf("2026-11-29T20:00:00.000Z")).toBe("2026-11-30");
    expect(indiaDateOf("2026-11-29T10:00:00.000Z")).toBe("2026-11-29");
  });
});
