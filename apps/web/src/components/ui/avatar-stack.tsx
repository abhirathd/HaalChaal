// Restyled to HaalChaal tokens from EasyUI.
"use client";

import * as React from "react";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../../lib/utils";

export interface AvatarStackItem {
  id: string | number;
  src?: string;
  alt?: string;
  name?: string;
  fallback?: string;
}

export interface AvatarStackProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Array of avatar objects to render */
  avatars: AvatarStackItem[];
  /** Maximum number of avatars shown before truncation (+N badge) */
  max?: number;
  /** Size of each avatar circle */
  size?: "sm" | "md" | "lg" | "xl";
  /** Spacing / overlap amount between adjacent avatars */
  overlap?: "sm" | "md" | "lg";
  /** Whether to show the count badge when total avatars exceed max */
  showCount?: boolean;
  /** Whether to display a floating name/alt tooltip on hover */
  showTooltip?: boolean;
}

const sizeClasses = {
  sm: "h-7 w-7 text-xs",
  md: "h-9 w-9 text-sm",
  lg: "h-11 w-11 text-base",
  xl: "h-14 w-14 text-lg",
};

const overlapClasses = {
  sm: "-ml-2",
  md: "-ml-3",
  lg: "-ml-4",
};

function getInitials(name?: string) {
  if (!name) return "?";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

/** Overlapping row of people's avatars with a name tooltip and a "+N more" badge. */
export function AvatarStack({
  avatars,
  max = 5,
  size = "lg",
  overlap = "md",
  showCount = true,
  showTooltip = true,
  className,
  ...props
}: AvatarStackProps) {
  const reduceMotion = useReducedMotion();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const visibleAvatars = avatars.slice(0, max);
  const remainingCount = Math.max(avatars.length - max, 0);

  return (
    <div className={cn("flex items-center justify-center", className)} role="group" {...props}>
      {visibleAvatars.map((avatar, index) => {
        const isHovered = hoveredIndex === index;
        const displayName = avatar.name ?? avatar.alt;

        return (
          <div
            key={avatar.id}
            className={cn("relative shrink-0 select-none", index > 0 && overlapClasses[overlap])}
            style={{ zIndex: isHovered ? 50 : visibleAvatars.length - index }}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <AnimatePresence>
              {showTooltip && isHovered && displayName && (
                <motion.div
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.15 }}
                  className="pointer-events-none absolute -top-9 left-1/2 z-50 -translate-x-1/2 rounded-control border border-line bg-paper px-2 py-0.5 text-xs font-medium whitespace-nowrap text-ink"
                >
                  {displayName}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              animate={{
                scale: isHovered && !reduceMotion ? 1.15 : 1,
                y: isHovered && !reduceMotion ? -4 : 0,
              }}
              transition={{ duration: reduceMotion ? 0 : 0.15 }}
              className={cn(
                "relative overflow-hidden rounded-full border-2 border-background bg-neel-soft",
                isHovered && "ring-2 ring-neel",
                sizeClasses[size],
              )}
            >
              {avatar.src ? (
                <img
                  src={avatar.src}
                  alt={avatar.alt ?? ""}
                  className="block h-full w-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-neel-soft font-medium text-neel">
                  {avatar.fallback ?? getInitials(avatar.name ?? avatar.alt)}
                </div>
              )}
            </motion.div>
          </div>
        );
      })}

      {showCount && remainingCount > 0 && (
        <div
          className={cn(
            "relative z-10 flex shrink-0 items-center justify-center rounded-full border-2 border-background bg-neel-soft font-medium text-neel",
            overlapClasses[overlap],
            sizeClasses[size],
          )}
          aria-label={`${remainingCount} more`}
        >
          +{remainingCount}
        </div>
      )}
    </div>
  );
}

export default AvatarStack;
