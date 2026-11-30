import type { Story } from "@haalchaal/contracts";
import { describe, expect, it } from "vitest";
import { ALL_TOPICS, filterStories, topicsOf } from "./filter-stories";

const story = (overrides: Partial<Story>): Story => ({
  id: "s1",
  topic: "Her wedding",
  text: "We walked to the temple in Satara.",
  people: ["Dinkar"],
  places: ["Satara"],
  year: 1978,
  createdAt: "2026-11-01T10:00:00.000Z",
  ...overrides,
});

const stories = [
  story({ id: "s1" }),
  story({
    id: "s2",
    topic: "School days",
    text: "The slate was heavy.",
    people: [],
    places: ["Pune"],
  }),
];

describe("filterStories", () => {
  it("returns everything for an empty search and all topics", () => {
    expect(filterStories(stories, "  ", ALL_TOPICS)).toHaveLength(2);
  });

  it("matches topic, text, people and places without regard to case", () => {
    expect(filterStories(stories, "WEDDING", ALL_TOPICS).map((s) => s.id)).toEqual(["s1"]);
    expect(filterStories(stories, "slate", ALL_TOPICS).map((s) => s.id)).toEqual(["s2"]);
    expect(filterStories(stories, "dinkar", ALL_TOPICS).map((s) => s.id)).toEqual(["s1"]);
    expect(filterStories(stories, "pune", ALL_TOPICS).map((s) => s.id)).toEqual(["s2"]);
  });

  it("combines the topic filter with the search", () => {
    expect(filterStories(stories, "satara", { kind: "topic", name: "School days" })).toEqual([]);
    expect(
      filterStories(stories, "", { kind: "topic", name: "School days" }).map((s) => s.id),
    ).toEqual(["s2"]);
  });
});

describe("topicsOf", () => {
  it("lists each topic once, alphabetically", () => {
    expect(topicsOf([...stories, story({ id: "s3" })])).toEqual(["Her wedding", "School days"]);
  });
});

describe("filterStories with an exact topic", () => {
  it("keeps a topic named all separate from the all-topics choice", () => {
    const withAll = [story({ id: "s4", topic: "all" }), story({ id: "s5", topic: "" })];
    expect(filterStories(withAll, "", { kind: "topic", name: "all" }).map((s) => s.id)).toEqual([
      "s4",
    ]);
    expect(filterStories(withAll, "", { kind: "topic", name: "" }).map((s) => s.id)).toEqual([
      "s5",
    ]);
    expect(filterStories(withAll, "", ALL_TOPICS)).toHaveLength(2);
  });
});
