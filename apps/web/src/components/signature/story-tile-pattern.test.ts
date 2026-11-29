import { describe, expect, it } from "vitest";
import { hashTopic, pickTileLook, previewText } from "./story-tile-pattern";

describe("pickTileLook", () => {
  it("is stable for the same topic, ignoring case and spacing", () => {
    expect(pickTileLook("Wedding in Pune")).toEqual(pickTileLook("  wedding in pune "));
  });

  it("spreads different topics across looks", () => {
    const topics = ["School", "Garden", "Train trip", "Festival", "Recipe", "Village", "War"];
    const looks = new Set(topics.map((topic) => JSON.stringify(pickTileLook(topic))));
    expect(looks.size).toBeGreaterThan(2);
  });

  it("hashes to a non-negative integer", () => {
    expect(hashTopic("anything")).toBeGreaterThanOrEqual(0);
  });
});

describe("previewText", () => {
  it("keeps short text whole", () => {
    expect(previewText("Short story.")).toBe("Short story.");
  });

  it("cuts long text at a word", () => {
    const result = previewText("word ".repeat(40));
    expect(result.length).toBeLessThanOrEqual(93);
    expect(result.endsWith("...")).toBe(true);
  });
});
