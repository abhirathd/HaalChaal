import { describe, expect, it } from "vitest";
import { resolveTheme } from "./theme";

describe("resolveTheme", () => {
  it.each([
    ["light", false, "light"],
    ["light", true, "light"],
    ["dark", false, "dark"],
    ["system", true, "dark"],
    ["system", false, "light"],
  ] as const)("%s on a device that prefers dark=%s shows %s", (preference, dark, expected) => {
    expect(resolveTheme(preference, dark)).toBe(expected);
  });
});
