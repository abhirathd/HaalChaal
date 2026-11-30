import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { AnimatedNumber } from "@/components/easyui/AnimatedNumber";
import { TextEffect } from "@/components/ui/text-effect";
import { cn } from "@/lib/utils";
import type { DotTrackerPercentProps } from "./DotTracker";
import { DotTrackerPercentGrid } from "./dot-tracker-percent-grid";
import { summarisePercent } from "./dot-tracker-summary";

const CYCLE_MILLISECONDS = 4500;

/** Percentage grid with the big number, a comparison line and a row of metric buttons. */
export function DotTrackerPercent({
  metrics,
  selectedIndex,
  onIndexChange,
  previousLabel = "last month",
  className,
}: DotTrackerPercentProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [ownIndex, setOwnIndex] = useState(0);
  const [hasReaderPicked, setHasReaderPicked] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isPaused = isHovered || isFocused;
  // One full round, then it rests on the first metric: moving forever would never let it be read.
  const [stepsLeft, setStepsLeft] = useState(metrics.length);

  const isControlled = selectedIndex !== undefined;
  const activeIndex = isControlled ? selectedIndex : ownIndex;
  const metric = metrics[activeIndex] ?? metrics[0];
  const isCycling =
    !shouldReduceMotion &&
    !isControlled &&
    !hasReaderPicked &&
    !isPaused &&
    stepsLeft > 0 &&
    metrics.length > 1;

  useEffect(() => {
    if (!isCycling) return;
    const timer = window.setInterval(() => {
      setOwnIndex((current) => (current + 1) % metrics.length);
      setStepsLeft((left) => left - 1);
    }, CYCLE_MILLISECONDS);
    return () => window.clearInterval(timer);
  }, [isCycling, metrics.length]);

  if (!metric) return null;

  const value = Math.round(metric.value);
  const summary = summarisePercent(metric.label, metric.value, metric.previous, previousLabel);

  const pick = (index: number) => {
    setHasReaderPicked(true);
    setOwnIndex(index);
    onIndexChange?.(index);
  };

  return (
    <div
      className={cn("flex flex-col gap-4", className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsFocused(false);
      }}
    >
      <div className="flex flex-wrap items-center gap-6">
        <div role="img" aria-label={summary}>
          <DotTrackerPercentGrid
            key={`${activeIndex}-${metric.label}`}
            value={metric.value}
            tone={metric.tone ?? "neel"}
            shouldRipple={!shouldReduceMotion}
          />
        </div>
        <div className="flex flex-col gap-1">
          <div className="font-display text-5xl text-ink">
            {shouldReduceMotion ? (
              <span>{value}%</span>
            ) : (
              <AnimatedNumber value={value} suffix="%" className="font-display text-ink" />
            )}
          </div>
          <div className="text-lg text-ink">
            {shouldReduceMotion ? (
              metric.label
            ) : (
              <TextEffect key={metric.label} per="word" preset="fade">
                {metric.label}
              </TextEffect>
            )}
          </div>
          {metric.previous === null ? null : (
            <p className="text-sm text-ink-soft">
              vs {Math.round(metric.previous)}% {previousLabel}
            </p>
          )}
        </div>
      </div>
      {metrics.length > 1 ? (
        <div role="group" aria-label="Choose what to show" className="flex flex-wrap gap-2">
          {metrics.map((option, index) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={index === activeIndex}
              onClick={() => pick(index)}
              className={cn(
                "rounded-full border px-3 py-1 text-sm focus-visible:ring-2 focus-visible:ring-neel focus-visible:outline-none",
                index === activeIndex
                  ? "border-neel bg-neel-soft text-neel"
                  : "border-line text-ink-soft",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {summary}
      </p>
    </div>
  );
}
