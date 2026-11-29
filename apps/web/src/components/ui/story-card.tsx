// Restyled to HaalChaal tokens from EasyUI.
"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../../lib/utils";

export interface StoryCard {
  id: string | number;
  title: string;
  description?: string;
  image: string;
  imageAlt?: string;
  href?: string;
  ctaLabel?: string;
}

export interface StoryCardsProps extends React.HTMLAttributes<HTMLDivElement> {
  cards?: StoryCard[];
  initialIndex?: number;
  /** Moves on by itself. Off by default and never runs when the visitor prefers reduced motion. */
  autoPlay?: boolean;
  autoPlayInterval?: number;
  showNavigation?: boolean;
  loop?: boolean;
  /** Lets the mouse wheel change stories. Off by default so page scrolling is not hijacked. */
  enableWheelScroll?: boolean;
  title?: string;
  subtitle?: string;
  className?: string;
  /** Overrides the height of the card track, e.g. "h-[220px] sm:h-[220px] lg:h-[220px]". */
  trackClassName?: string;
}

const defaultCards: StoryCard[] = [
  {
    id: 1,
    title: "A good week for Papa",
    description: "Every dose taken on time and three calls answered.",
    image:
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1600&q=85",
    imageAlt: "Sunlit living room",
    ctaLabel: "Read the summary",
  },
  {
    id: 2,
    title: "Refill coming up",
    description: "Blood pressure tablets run out in four days.",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Pharmacy shelf",
    ctaLabel: "Order a refill",
  },
  {
    id: 3,
    title: "Evening walk",
    description: "Mentioned a walk in the park on the last call.",
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Path through a park",
    ctaLabel: "Read the call",
  },
];

/** Normalizes an integer index to a circular array index in [0, length - 1]. */
const getWrappedIndex = (index: number, length: number) => {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
};

type Layout = "mobile" | "tablet" | "desktop";

const SLOT_WIDTHS: Record<Layout, readonly string[]> = {
  mobile: ["82%", "13%", "5%", "0%"],
  tablet: ["74%", "15%", "8%", "3%", "0%"],
  desktop: ["68%", "12%", "8%", "6%", "0%"],
};

const navButtonClass =
  "flex h-10 w-10 items-center justify-center rounded-[10px] border border-line bg-paper text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neel";

function ArrowIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={direction === "left" ? "M19 12H5M11 18L5 12L11 6" : "M5 12H19M13 6L19 12L13 18"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Row of story cards: one large active card with narrow previews of the next ones. */
export const StoryCards: React.FC<StoryCardsProps> = ({
  cards = defaultCards,
  initialIndex = 0,
  autoPlay = false,
  autoPlayInterval = 5000,
  showNavigation = true,
  loop = true,
  enableWheelScroll = false,
  title = "What's happening",
  subtitle,
  trackClassName,
  className,
  ...props
}) => {
  const shouldReduceMotion = useReducedMotion();
  const lastWheelTime = useRef<number>(0);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const hasCards = cards.length > 0;
  const hasMultipleCards = cards.length > 1;

  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== "undefined" ? window.innerWidth : 1024,
  );

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const layout: Layout =
    viewportWidth < 640 ? "mobile" : viewportWidth < 1024 ? "tablet" : "desktop";
  const isMobile = layout === "mobile";

  // Virtual continuous index allowing endless forward and backward looping
  const [virtualIndex, setVirtualIndex] = useState<number>(initialIndex);
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const activeIndex = useMemo(
    () => (hasCards ? getWrappedIndex(virtualIndex, cards.length) : 0),
    [virtualIndex, cards.length, hasCards],
  );
  const activeCard = cards[activeIndex];

  const goTo = useCallback(
    (targetVirtualIndex: number) => {
      if (!hasCards) return;
      if (!loop && (targetVirtualIndex < 0 || targetVirtualIndex >= cards.length)) return;
      setVirtualIndex(targetVirtualIndex);
    },
    [hasCards, loop, cards.length],
  );

  const next = useCallback(() => {
    if (!hasMultipleCards) return;
    setVirtualIndex((current) => (!loop && current >= cards.length - 1 ? current : current + 1));
  }, [hasMultipleCards, loop, cards.length]);

  const previous = useCallback(() => {
    if (!hasMultipleCards) return;
    setVirtualIndex((current) => (!loop && current <= 0 ? current : current - 1));
  }, [hasMultipleCards, loop]);

  const handleWheel = useCallback(
    (event: React.WheelEvent) => {
      if (!enableWheelScroll || !hasMultipleCards) return;

      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (Math.abs(delta) < 18) return;

      // Throttled so high-frequency trackpads do not skip several cards at once
      const now = Date.now();
      if (now - lastWheelTime.current < 320) return;
      lastWheelTime.current = now;

      if (delta > 0) next();
      else previous();
    },
    [enableWheelScroll, hasMultipleCards, next, previous],
  );

  const handleTouchStart = useCallback((event: React.TouchEvent) => {
    const touch = event.touches[0];
    if (!touch) return;
    touchStartX.current = touch.clientX;
    touchStartY.current = touch.clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (event: React.TouchEvent) => {
      const touch = event.changedTouches[0];
      if (!touch || touchStartX.current === null || touchStartY.current === null) return;

      const deltaX = touchStartX.current - touch.clientX;
      const deltaY = touchStartY.current - touch.clientY;

      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 40) {
        if (deltaX > 0) next();
        else previous();
      }

      touchStartX.current = null;
      touchStartY.current = null;
    },
    [next, previous],
  );

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!hasMultipleCards) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      previous();
    }
  };

  // Paused while the pointer is over the stories, and never started under reduced motion
  useEffect(() => {
    if (!autoPlay || shouldReduceMotion || !hasMultipleCards || isHovered) return;
    const timer = window.setInterval(next, Math.max(autoPlayInterval, 1200));
    return () => window.clearInterval(timer);
  }, [autoPlay, autoPlayInterval, hasMultipleCards, isHovered, next, shouldReduceMotion]);

  if (!hasCards) return null;

  // Sliding window: -1 exits left, 0 is active, 1 to 3 are previews, 4 enters on the right.
  // Slots that would repeat a card already shown are left out.
  const visibleCards = [-1, 0, 1, 2, 3, 4].flatMap((offset) => {
    if (offset < 0 ? !hasMultipleCards : offset >= cards.length) return [];
    const slotVirtualIndex = virtualIndex + offset;
    const card = cards[getWrappedIndex(slotVirtualIndex, cards.length)];
    return card ? [{ slotVirtualIndex, relativePos: offset, card }] : [];
  });

  const showControls = hasMultipleCards && showNavigation;

  return (
    <section
      aria-label="Stories"
      className={cn("w-full select-none", className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onKeyDown={handleKeyDown}
      {...props}
    >
      <div className="mb-4 flex items-end justify-between gap-4 sm:mb-6">
        {(title || subtitle) && (
          <div className="min-w-0 flex-1">
            {title && (
              <h2 className="truncate font-display text-xl font-bold text-ink sm:text-2xl">
                {title}
              </h2>
            )}
            {subtitle && <p className="mt-1 truncate text-sm text-ink-soft">{subtitle}</p>}
          </div>
        )}

        {showControls && (
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={previous}
              aria-label="Previous story"
              className={navButtonClass}
            >
              <ArrowIcon direction="left" />
            </button>
            <button type="button" onClick={next} aria-label="Next story" className={navButtonClass}>
              <ArrowIcon direction="right" />
            </button>
          </div>
        )}
      </div>

      <div
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={cn(
          "flex h-[320px] w-full gap-2.5 overflow-hidden sm:h-[400px] sm:gap-3 lg:h-[460px]",
          trackClassName,
        )}
        role="region"
        aria-live="polite"
        aria-label={`Story ${activeIndex + 1} of ${cards.length}`}
      >
        {visibleCards.map(({ slotVirtualIndex, relativePos, card }) => {
          const isActive = relativePos === 0;
          const isExiting = relativePos < 0;
          const isEntering = isMobile ? relativePos >= 3 : relativePos >= 4;
          const isHidden = isExiting || isEntering;
          const widthStyle = !hasMultipleCards
            ? "100%"
            : isExiting
              ? "0%"
              : (SLOT_WIDTHS[layout][relativePos] ?? "0%");
          // Collapsing margin avoids an empty flex gap on the left during exit
          const marginCompensation = isExiting ? (isMobile ? "-0.625rem" : "-0.75rem") : "0rem";
          const activate = () => {
            if (!isActive) goTo(slotVirtualIndex);
          };

          return (
            <motion.div
              key={slotVirtualIndex}
              {...(hasMultipleCards
                ? {
                    onClick: activate,
                    onKeyDown: (event: React.KeyboardEvent) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        activate();
                      }
                    },
                    tabIndex: isHidden ? -1 : 0,
                    role: "button",
                    "aria-label": `Story: ${card.title}`,
                    "aria-current": isActive ? ("true" as const) : undefined,
                  }
                : {})}
              initial={false}
              animate={{
                width: widthStyle,
                marginRight: marginCompensation,
                opacity: isHidden ? 0 : 1,
              }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 150, damping: 24, mass: 0.8 }
              }
              className={cn(
                "group relative min-w-0 shrink-0 overflow-hidden rounded-[20px] border border-line bg-wall text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neel",
                isActive || !hasMultipleCards ? "cursor-default" : "cursor-pointer",
                isHidden && "pointer-events-none",
              )}
            >
              <img
                src={card.image}
                alt={card.imageAlt ?? card.title}
                loading={isActive ? "eager" : "lazy"}
                draggable={false}
                className="absolute inset-0 h-full w-full object-cover"
              />

              {!isActive && <div aria-hidden className="absolute inset-0 bg-ink/25" />}

              <AnimatePresence mode="wait" initial={false}>
                {isActive && (
                  <motion.div
                    key={`active-content-${card.id}-${slotVirtualIndex}`}
                    initial={false}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
                    className="absolute inset-x-3 bottom-3 rounded-[14px] border border-line bg-paper p-4 sm:inset-x-4 sm:bottom-4"
                  >
                    <h3 className="line-clamp-2 font-display text-lg font-semibold text-ink sm:text-xl">
                      {card.title}
                    </h3>

                    {card.description && (
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                        {card.description}
                      </p>
                    )}

                    {card.href && (
                      <a
                        href={card.href}
                        onClick={(event) => event.stopPropagation()}
                        className="mt-3 inline-flex min-h-11 items-center rounded-[10px] bg-neel px-3.5 py-2 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neel"
                      >
                        {card.ctaLabel ?? "Read more"}
                      </a>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {cards.length > 1 && activeCard?.description && (
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-soft sm:text-base">
          {activeCard.description}
        </p>
      )}
    </section>
  );
};
