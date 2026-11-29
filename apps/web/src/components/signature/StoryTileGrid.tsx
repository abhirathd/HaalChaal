import type { Story } from "@haalchaal/contracts";
import { Link } from "react-router";

export interface StoryTileGridProps {
  stories: Story[];
  /** Where a tile links to, e.g. (story) => story.id for "/p/:parentId/memories/:storyId". */
  storyHref: (story: Story) => string;
  className?: string;
}

/**
 * The memory archive as tiles: each tile has a pattern tinted by its topic, reveals as it
 * scrolls into view, and draws its border on hover or focus.
 * Placeholder: the S2 agent builds the real grid against these props.
 */
export function StoryTileGrid({ stories, storyHref, className }: StoryTileGridProps) {
  return (
    <ul className={className}>
      {stories.map((story) => (
        <li key={story.id}>
          <Link to={storyHref(story)}>{story.topic}</Link>
        </li>
      ))}
    </ul>
  );
}
