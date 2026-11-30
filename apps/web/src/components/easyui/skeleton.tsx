// Restyled to HaalChaal tokens from EasyUI.
"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../../lib/utils";

export type SkeletonProps = React.ComponentProps<"div">;

/** A quiet placeholder block. The light sweep is skipped when the visitor prefers reduced motion. */
export function Skeleton({ className, ...props }: SkeletonProps) {
  const reduceMotion = useReducedMotion();
  return (
    <div
      aria-hidden
      className={cn("relative overflow-hidden rounded-control bg-line", className)}
      {...props}
    >
      {!reduceMotion && (
        <motion.span
          className="absolute inset-0 bg-gradient-to-r from-transparent via-paper/60 to-transparent"
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.2 }}
        />
      )}
    </div>
  );
}

const WIDTHS = ["100%", "94%", "98%", "88%"];

export interface SkeletonTextProps {
  lines?: number;
  className?: string;
}

/** Placeholder for a paragraph; the last line is shorter. */
export function SkeletonText({ lines = 3, className }: SkeletonTextProps) {
  return (
    <div aria-hidden className={cn("space-y-2.5", className)}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          className="h-3.5"
          style={{
            width:
              index === lines - 1 && lines > 1 ? "62%" : (WIDTHS[index % WIDTHS.length] ?? "100%"),
          }}
        />
      ))}
    </div>
  );
}

export interface SkeletonAvatarProps {
  size?: number;
  className?: string;
}

/** Round placeholder for a person's photo. */
export function SkeletonAvatar({ size = 40, className }: SkeletonAvatarProps) {
  return (
    <Skeleton
      className={cn("shrink-0 rounded-full", className)}
      style={{ width: size, height: size }}
    />
  );
}

export interface SkeletonRevealProps {
  loading: boolean;
  skeleton: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * Swap a skeleton for real content. Make the skeleton roughly the same size as the content
 * so nothing jumps. With reduced motion the swap is instant.
 */
export function SkeletonReveal({ loading, skeleton, children, className }: SkeletonRevealProps) {
  const reduceMotion = useReducedMotion();
  return (
    <div className={className}>
      <AnimatePresence mode="wait" initial={false}>
        {loading ? (
          <motion.div
            key="skeleton"
            role="status"
            aria-busy="true"
            aria-label="Loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.12 }}
          >
            {skeleton}
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.25, ease: [0.32, 0.72, 0, 1] }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
