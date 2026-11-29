import type { Story } from "@haalchaal/contracts";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Link } from "react-router";
import { StoryTileArt } from "./story-tile-art";
import { pickTileLook, previewText } from "./story-tile-pattern";

/** One memory tile: pattern, topic, year, a short preview and the people in it. */
export function StoryTileCard({ story, href }: { story: Story; href: string }) {
  const reduceMotion = useReducedMotion();
  const [isActive, setIsActive] = useState(false);
  const { pattern, tint } = pickTileLook(story.topic);
  const accessibleName = story.year ? `${story.topic}, ${story.year}` : story.topic;
  const isDrawing = isActive && !reduceMotion;

  return (
    <Link
      to={href}
      aria-label={accessibleName}
      onMouseEnter={() => setIsActive(true)}
      onMouseLeave={() => setIsActive(false)}
      onFocus={() => setIsActive(true)}
      onBlur={() => setIsActive(false)}
      className="relative block h-full rounded-xl border border-line bg-paper paper-grain focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neel"
    >
      <StoryTileArt pattern={pattern} tint={tint} />
      <div className="flex flex-col gap-2 p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-lg leading-snug text-ink">{story.topic}</h3>
          {story.year ? <span className="text-sm text-ink-soft">{story.year}</span> : null}
        </div>
        <p className="text-sm leading-relaxed text-ink">{previewText(story.text)}</p>
        {story.people.length > 0 ? (
          <p className="text-xs text-ink-soft">{story.people.join(", ")}</p>
        ) : null}
      </div>
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
        <motion.rect
          x="1"
          y="1"
          width="calc(100% - 2px)"
          height="calc(100% - 2px)"
          rx="12"
          fill="none"
          strokeWidth="2"
          style={{ stroke: "var(--neel)" }}
          initial={false}
          animate={{ pathLength: isDrawing ? 1 : 0, opacity: isDrawing ? 1 : 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        />
      </svg>
    </Link>
  );
}
