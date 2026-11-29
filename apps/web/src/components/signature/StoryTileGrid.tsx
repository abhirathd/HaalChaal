import type { Story } from "@haalchaal/contracts";
import { InView } from "@/components/ui/in-view";
import { cn } from "@/lib/utils";
import { StoryTileCard } from "./story-tile-card";

export interface StoryTileGridProps {
  stories: Story[];
  /** Where a tile links to, e.g. (story) => story.id for "/p/:parentId/memories/:storyId". */
  storyHref: (story: Story) => string;
  className?: string;
}

/**
 * The memory archive as tiles: each tile has a pattern tinted by its topic, reveals as it
 * scrolls into view, and draws its border on hover or focus.
 */
export function StoryTileGrid({ stories, storyHref, className }: StoryTileGridProps) {
  if (stories.length === 0) return null;

  return (
    <ul
      className={cn(
        "grid grid-cols-1 gap-4",
        // As many columns as stories, up to three, so no column stands empty.
        stories.length >= 2 && "md:grid-cols-2",
        stories.length >= 3 && "lg:grid-cols-3",
        className,
      )}
    >
      {stories.map((story, index) => (
        <InView
          key={story.id}
          as="li"
          once
          viewOptions={{ once: true, margin: "0px 0px -10% 0px" }}
          variants={{
            hidden: { opacity: 0, y: 12 },
            visible: { opacity: 1, y: 0 },
          }}
          transition={{ duration: 0.4, delay: Math.min(index % 3, 2) * 0.08 }}
        >
          <StoryTileCard story={story} href={storyHref(story)} />
        </InView>
      ))}
    </ul>
  );
}
