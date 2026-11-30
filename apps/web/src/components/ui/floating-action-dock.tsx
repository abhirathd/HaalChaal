// Restyled to HaalChaal tokens from EasyUI.
"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { MotionValue } from "motion/react";
import { cn } from "../../lib/utils";

export interface DockItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
  /** Shows a small dot and announces "has updates" */
  badge?: boolean;
  /** Colour of the badge dot: urgent (default), attention or neutral */
  badgeTone?: "urgent" | "attention" | "neutral";
}

export interface FloatingActionDockProps {
  items: DockItem[];
  className?: string;
  activeId?: string;
  /** Accessible name of the navigation landmark */
  ariaLabel?: string;
}

const BADGE_TONE_CLASS = {
  urgent: "bg-sindoor",
  attention: "bg-haldi",
  neutral: "bg-neel",
} as const;

function DockIcon({
  item,
  mouseX,
  isActive,
  canMagnify,
}: {
  item: DockItem;
  mouseX: MotionValue<number>;
  isActive?: boolean;
  canMagnify: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const badgeStatusId = useId();

  const distance = useTransform(mouseX, (value: number) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return value - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-120, 0, 120], [44, 56, 44]);
  const width = useSpring(widthSync, { mass: 0.1, stiffness: 180, damping: 14 });

  return (
    <motion.button
      ref={ref}
      type="button"
      style={canMagnify ? { width, height: width } : undefined}
      onClick={item.onClick}
      aria-label={item.label}
      aria-describedby={item.badge ? badgeStatusId : undefined}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative flex size-11 items-center justify-center rounded-control border border-line bg-paper text-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neel",
        isActive && "border-neel text-neel",
      )}
    >
      <span className="pointer-events-none absolute -top-8 left-1/2 z-20 -translate-x-1/2 rounded-control border border-line bg-paper px-2 py-0.5 text-xs font-medium whitespace-nowrap text-ink opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
        {item.label}
      </span>

      <span className="[&>svg]:h-5 [&>svg]:w-5">{item.icon}</span>

      {item.badge && (
        <>
          <span
            aria-hidden
            className={cn(
              "absolute top-1 right-1 h-2 w-2 rounded-full",
              BADGE_TONE_CLASS[item.badgeTone ?? "urgent"],
            )}
          />
          <span id={badgeStatusId} className="sr-only">
            has updates
          </span>
        </>
      )}

      {isActive && (
        <span
          aria-hidden
          className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-neel"
        />
      )}
    </motion.button>
  );
}

/** Row of icon buttons that grows toward the pointer on devices with a mouse. */
export const FloatingActionDock: React.FC<FloatingActionDockProps> = ({
  items,
  className,
  activeId,
  ariaLabel = "Quick actions",
}) => {
  const reduceMotion = useReducedMotion();
  const mouseX = useMotionValue(Infinity);
  const [hasFinePointer, setHasFinePointer] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(pointer: fine)");
    setHasFinePointer(query.matches);
    const update = (event: MediaQueryListEvent) => setHasFinePointer(event.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const canMagnify = hasFinePointer && !reduceMotion;

  return (
    <motion.nav
      aria-label={ariaLabel}
      onMouseMove={canMagnify ? (event) => mouseX.set(event.clientX) : undefined}
      onMouseLeave={canMagnify ? () => mouseX.set(Infinity) : undefined}
      className={cn(
        "inline-flex items-end gap-2.5 rounded-panel border border-line bg-paper px-3 py-2.5",
        className,
      )}
    >
      {items.map((item) => (
        <DockIcon
          key={item.id}
          item={item}
          mouseX={mouseX}
          isActive={activeId === item.id}
          canMagnify={canMagnify}
        />
      ))}
    </motion.nav>
  );
};
