import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ArtSvgProps {
  viewBox: string;
  children: ReactNode;
  className?: string;
}

/**
 * The frame every side-table drawing shares: an ink outline the colour of the text, so each object
 * reads as one block-printed layer. Decorative; the button around it carries the name.
 */
export function ArtSvg({ viewBox, children, className }: ArtSvgProps) {
  return (
    <svg
      viewBox={viewBox}
      aria-hidden="true"
      focusable="false"
      strokeWidth={2.2}
      strokeLinejoin="round"
      strokeLinecap="round"
      className={cn("block h-auto w-full overflow-visible stroke-ink", className)}
    >
      {children}
    </svg>
  );
}
