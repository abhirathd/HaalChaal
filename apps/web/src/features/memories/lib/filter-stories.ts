import type { Story } from "@haalchaal/contracts";

/** Either every story or exactly one topic; a topic named "all" is still just a topic. */
export type TopicFilter = { kind: "all" } | { kind: "topic"; name: string };

export const ALL_TOPICS: TopicFilter = { kind: "all" };

/** The distinct topics in the archive, alphabetical, for the topic filter. */
export const topicsOf = (stories: Story[]): string[] =>
  [...new Set(stories.map((story) => story.topic))].sort((a, b) => a.localeCompare(b));

const matchesQuery = (story: Story, query: string): boolean => {
  const needle = query.trim().toLowerCase();
  if (needle === "") return true;
  return [story.topic, story.text, ...story.people, ...story.places].some((field) =>
    field.toLowerCase().includes(needle),
  );
};

/** Stories whose topic, text, people or places contain the search, optionally in one topic. */
export const filterStories = (stories: Story[], query: string, topic: TopicFilter): Story[] =>
  stories.filter(
    (story) => (topic.kind === "all" || story.topic === topic.name) && matchesQuery(story, query),
  );
