import { describe, expect, it } from "vitest";
import { DEMO_VIDEO, demoVideoEmbedUrl } from "./demo-video";

describe("demoVideoEmbedUrl", () => {
  it("uses the privacy-enhanced player for the demo video", () => {
    const url = new URL(demoVideoEmbedUrl(0));
    expect(url.origin).toBe("https://www.youtube-nocookie.com");
    expect(url.pathname).toBe(`/embed/${DEMO_VIDEO.youTubeId}`);
    expect(url.searchParams.get("autoplay")).toBe("1");
  });

  it("starts at whole seconds and never before the start", () => {
    expect(new URL(demoVideoEmbedUrl(42.7)).searchParams.get("start")).toBe("42");
    expect(new URL(demoVideoEmbedUrl(-5)).searchParams.get("start")).toBe("0");
  });
});
