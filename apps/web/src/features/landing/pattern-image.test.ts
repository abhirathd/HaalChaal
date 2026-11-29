import { describe, expect, it } from "vitest";
import { buildPatternImage } from "./pattern-image";

describe("buildPatternImage", () => {
  it("returns an SVG data URI of the requested size", () => {
    const uri = buildPatternImage(960, 400);
    expect(uri.startsWith("data:image/svg+xml")).toBe(true);
    const svg = decodeURIComponent(uri.split(",")[1] ?? "");
    expect(svg).toContain('width="960"');
    expect(svg).toContain('height="400"');
  });

  it("uses no hex colours", () => {
    expect(decodeURIComponent(buildPatternImage(960, 400))).not.toMatch(/#[0-9a-f]{3,6}/i);
  });
});
