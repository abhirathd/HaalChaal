// Restyled to HaalChaal tokens from EasyUI.
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUp, ChevronRight } from "lucide-react";
import { cn } from "../../lib/utils";
import { motionTransitions } from "../../lib/motion-tokens";

export interface NavSectionItem {
  id: string;
  label: string;
  index?: string;
}

export interface ScrollProgressNavProps {
  /** Section navigation items */
  sections?: NavSectionItem[];
  /** Threshold in px to morph into floating pill */
  scrollThreshold?: number;
  /** Active section manual override or default */
  activeId?: string;
  /** Position mode: 'fixed' attaches to screen viewport, 'inline'/'sticky' stays within parent container */
  mode?: "fixed" | "inline" | "sticky";
  /** Optional scroll container reference */
  containerRef?: React.RefObject<HTMLElement | null>;
  /** Callback fired when a section is clicked */
  onSectionClick?: (id: string) => void;
  /** Position alignment when mode is 'fixed': 'top-center' | 'bottom-center' | 'top-right' */
  position?: "top-center" | "bottom-center" | "top-right";
  /** Custom class name */
  className?: string;
}

const defaultSections: NavSectionItem[] = [
  { id: "overview", index: "01", label: "Overview" },
  { id: "how-it-works", index: "02", label: "How it works" },
  { id: "medicines", index: "03", label: "Medicines" },
  { id: "alerts", index: "04", label: "Alerts" },
  { id: "help", index: "05", label: "Help" },
];

export const ScrollProgressNav: React.FC<ScrollProgressNavProps> = ({
  sections = defaultSections,
  scrollThreshold = 150,
  activeId: controlledActiveId,
  mode = "fixed",
  containerRef,
  onSectionClick,
  position = "top-center",
  className,
}) => {
  const uniqueId = React.useId();
  const isReducedMotion = useReducedMotion() ?? false;
  const scrollBehavior = isReducedMotion ? "auto" : "smooth";
  const [isFloating, setIsFloating] = useState(mode !== "inline");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<string>(
    controlledActiveId || sections[0]?.id || "",
  );
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (controlledActiveId) {
      setActiveSection(controlledActiveId);
    }
  }, [controlledActiveId]);

  const handleScroll = useCallback(() => {
    let totalHeight = 0;
    let currentScroll = 0;

    if (containerRef && containerRef.current) {
      const el = containerRef.current;
      totalHeight = el.scrollHeight - el.clientHeight;
      currentScroll = el.scrollTop;
    } else if (mode === "fixed") {
      totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      currentScroll = window.scrollY;
    }

    if (totalHeight > 0) {
      const progress = Math.min(100, Math.max(0, (currentScroll / totalHeight) * 100));
      setScrollProgress(progress);
    }

    if (mode === "fixed") {
      setIsFloating(currentScroll > scrollThreshold);
    }

    if (!controlledActiveId) {
      if (containerRef && containerRef.current) {
        const containerRect = containerRef.current.getBoundingClientRect();
        for (let i = sections.length - 1; i >= 0; i--) {
          const section = sections[i];
          if (!section) continue;
          const el = containerRef.current.querySelector<HTMLElement>(`#${section.id}`);
          if (el && el.getBoundingClientRect().top - containerRect.top <= 120) {
            setActiveSection(section.id);
            break;
          }
        }
      } else if (mode === "fixed") {
        for (let i = sections.length - 1; i >= 0; i--) {
          const section = sections[i];
          if (!section) continue;
          const el = document.getElementById(section.id);
          if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    }
  }, [scrollThreshold, controlledActiveId, sections, containerRef, mode]);

  useEffect(() => {
    const target = containerRef?.current || (mode === "fixed" ? window : null);
    if (!target) return;
    target.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => target.removeEventListener("scroll", handleScroll);
  }, [handleScroll, containerRef, mode]);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    onSectionClick?.(id);
    if (containerRef && containerRef.current) {
      const target = containerRef.current.querySelector<HTMLElement>(`#${id}`);
      if (target) {
        const containerTop = containerRef.current.getBoundingClientRect().top;
        const targetTop = target.getBoundingClientRect().top;
        containerRef.current.scrollBy({
          top: targetTop - containerTop - 20,
          behavior: scrollBehavior,
        });
      }
    } else {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: scrollBehavior, block: "start" });
      }
    }
    setIsExpanded(false);
  };

  const scrollToTop = () => {
    if (containerRef && containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: scrollBehavior });
    } else {
      window.scrollTo({ top: 0, behavior: scrollBehavior });
    }
  };

  const currentActiveItem = sections.find((s) => s.id === activeSection) || sections[0];

  const positionClasses = {
    "top-center": "top-6 left-1/2 -translate-x-1/2",
    "bottom-center": "bottom-6 left-1/2 -translate-x-1/2",
    "top-right": "top-6 right-6",
  };

  const wrapperClass =
    mode === "fixed"
      ? cn("fixed z-40 max-w-[95vw]", positionClasses[position])
      : mode === "sticky"
        ? "sticky top-3 z-20 w-fit mx-auto"
        : "relative w-fit mx-auto";

  return (
    <div className={cn("select-none", wrapperClass, className)}>
      <motion.nav
        layout
        transition={isReducedMotion ? { duration: 0 } : motionTransitions.springMorph}
        className={cn(
          "relative flex items-center gap-1 rounded-[14px] border bg-paper p-1",
          isFloating ? "border-neel" : "border-line",
        )}
        role="navigation"
        aria-label="Table of contents"
      >
        {/* Ambient progress line */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[14px]">
          <div
            className="absolute top-0 left-0 h-[2px] bg-neel"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>

        {/* Floating compact indicator (mobile or compact state) */}
        <div className="flex items-center gap-2 px-2 py-1 md:hidden">
          <span className="text-sm text-ink-soft">{currentActiveItem?.index}</span>
          <span className="text-sm font-medium text-ink">{currentActiveItem?.label}</span>
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="cursor-pointer rounded-[10px] p-1 text-ink-soft transition-colors hover:text-ink"
            aria-label="Toggle section menu"
          >
            <ChevronRight
              className={cn("h-3.5 w-3.5 transition-transform", isExpanded && "rotate-90")}
            />
          </button>
        </div>

        {/* Full navigation buttons (Desktop / Expanded) */}
        <div
          className={cn(
            "hidden items-center gap-0.5 md:flex",
            isExpanded
              ? "absolute top-12 right-0 left-0 !flex flex-col rounded-[14px] border border-line bg-paper p-2 md:relative md:top-auto md:flex-row md:border-none md:bg-transparent md:p-0"
              : "",
          )}
        >
          {sections.map((section, idx) => {
            const isActive = activeSection === section.id;
            const indexStr = section.index || `0${idx + 1}`;

            return (
              <button
                key={section.id}
                type="button"
                onClick={() => scrollToSection(section.id)}
                className={cn(
                  "relative inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
                  isActive ? "text-neel" : "text-ink-soft hover:text-ink",
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId={`active-scroll-pill-${uniqueId}`}
                    transition={isReducedMotion ? { duration: 0 } : motionTransitions.springMorph}
                    className="absolute inset-0 z-0 rounded-[10px] border border-line bg-neel-soft"
                  />
                )}
                <span className="relative z-10 text-[13px] text-ink-soft">{indexStr}</span>
                <span className="relative z-10">{section.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scroll To Top Action */}
        {isFloating && (
          <button
            type="button"
            onClick={scrollToTop}
            className="ml-0.5 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-line bg-wall text-ink-soft transition-colors hover:border-neel hover:text-ink"
            aria-label="Scroll back to top"
          >
            <ArrowUp className="h-3 w-3" />
          </button>
        )}
      </motion.nav>
    </div>
  );
};
