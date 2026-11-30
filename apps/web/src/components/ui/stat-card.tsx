// Restyled to HaalChaal tokens from the shadcn registries.
"use client";

import React, {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  CHART_COLORS,
  EASE_OUT,
  clamp,
  cx,
  defaultFormat,
  focus,
  muted,
  ring,
  useDismissOutside,
  useElementWidth,
} from "../../lib/chart-primitives";
import { monotonePath, pctText } from "../../lib/dashboard-chart-utils";

/* -------------------------------------------------------------------------- */
/*  StatCard / StatGrid                                                       */
/*                                                                            */
/*  KPI tiles with a count-up value, a delta pill, and a scrubable sparkline. */
/*  Hand-written SVG · light and dark · measures its own container.            */
/* -------------------------------------------------------------------------- */

export interface StatCardProps {
  label: string;
  /** The headline number (usually the latest point of `trend`) */
  value: number;
  /** Points for the sparkline, oldest → newest */
  trend: number[];
  /** Names for each trend point, shown while scrubbing (e.g. "Oct 12") */
  trendLabels?: string[];
  /** Previous-period value → the delta is computed from it */
  previous?: number;
  /** …or give the delta in percent directly */
  delta?: number;
  /** Which direction is good news. Use "down" for churn, latency, costs */
  goodWhen?: "up" | "down";
  /** Text under the number, e.g. "vs last 30 days" */
  period?: string;
  format?: (n: number) => string;
  color?: string;
  animated?: boolean;
  /** Fixed y-range [min, max] for the sparkline instead of fitting to the data; values are clamped into it */
  domain?: [number, number];
  /** Show the change chip next to the label (default true) */
  showDelta?: boolean;
  className?: string;
}

export function StatCard({
  label,
  value,
  trend,
  trendLabels,
  previous,
  delta,
  goodWhen = "up",
  period = "vs previous period",
  format = defaultFormat,
  color = CHART_COLORS[0],
  animated = true,
  domain,
  showDelta = true,
  className = "",
}: StatCardProps) {
  const reduce = useReducedMotion();
  const anim = animated && !reduce;
  const [boxRef, width] = useElementWidth<HTMLDivElement>(220);
  const svgRef = useRef<SVGSVGElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setActive] = useState<number | null>(null);
  const n = trend.length;
  // The trend can change under a selection; only a point that still exists counts as selected
  const active = n > 1 && selectedIndex !== null && selectedIndex < n ? selectedIndex : null;
  useDismissOutside(
    cardRef,
    active !== null,
    useCallback(() => setActive(null), []),
  );

  const H = 52,
    padX = 0,
    padT = 8,
    padB = 6;
  const min = domain ? domain[0] : n ? Math.min(...trend) : 0;
  const span = (domain ? domain[1] : n ? Math.max(...trend) : 1) - min || 1;
  const stepX = n > 1 ? (width - padX * 2) / (n - 1) : 0;
  const pts = trend.map(
    (v, i) =>
      [padX + i * stepX, padT + (1 - clamp((v - min) / span, 0, 1)) * (H - padT - padB)] as [
        number,
        number,
      ],
  );
  const line = monotonePath(pts);
  const lastPt = pts[n - 1] ?? [0, 0];
  const firstTrend = trend[0] ?? 0;
  const lastTrend = trend[n - 1] ?? 0;

  const pct =
    delta ??
    (previous !== undefined && previous !== 0
      ? ((value - previous) / Math.abs(previous)) * 100
      : n > 1 && firstTrend !== 0
        ? ((lastTrend - firstTrend) / Math.abs(firstTrend)) * 100
        : 0);
  const rounded = Math.round(pct * 10) / 10;
  const good = rounded === 0 ? null : goodWhen === "up" ? rounded > 0 : rounded < 0;

  /* number: counts up on mount, follows the scrubber afterwards */
  const fmt = useRef(format);
  const fmtVersion = useMotionValue(0);
  const shown = useMotionValue(anim ? 0 : value);
  const text = useTransform([shown, fmtVersion], (latest: number[]) => fmt.current(latest[0] ?? 0));
  // Publish the formatter after commit, then redraw the text even when the number is unchanged
  useLayoutEffect(() => {
    fmt.current = format;
    fmtVersion.set(fmtVersion.get() + 1);
  }, [format, fmtVersion]);
  const mounted = useRef(false);
  useEffect(() => {
    const target = active === null ? value : (trend[active] ?? value);
    const intro = !mounted.current;
    mounted.current = true;
    if (!anim) {
      shown.set(target);
      return;
    }
    const c = animate(shown, target, { duration: intro ? 1.1 : 0.22, ease: EASE_OUT });
    return () => c.stop();
  }, [active, value, trend, shown, anim]);

  /* scrub cursor */
  const curX = useSpring(0, { stiffness: 600, damping: 44, mass: 0.5 });
  const curY = useSpring(0, { stiffness: 600, damping: 44, mass: 0.5 });
  const seen = useRef(false);
  const activePoint = active === null ? undefined : pts[active];
  const activeX = activePoint?.[0];
  const activeY = activePoint?.[1];
  useEffect(() => {
    if (activeX === undefined || activeY === undefined) {
      seen.current = false;
      return;
    }
    if (!seen.current || !anim) {
      curX.jump(activeX);
      curY.jump(activeY);
      seen.current = true;
    } else {
      curX.set(activeX);
      curY.set(activeY);
    }
  }, [activeX, activeY, anim, curX, curY]);

  const move = (e: React.PointerEvent) => {
    if (n < 2 || !svgRef.current) return;
    const box = svgRef.current.getBoundingClientRect();
    setActive(clamp(Math.round((e.clientX - box.left - padX) / stepX), 0, n - 1));
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (n < 2) return;
    if (e.key === "ArrowRight") setActive((a) => clamp((a ?? n - 2) + 1, 0, n - 1));
    else if (e.key === "ArrowLeft") setActive((a) => clamp((a ?? n) - 1, 0, n - 1));
    else if (e.key === "Escape") setActive(null);
    else return;
    e.preventDefault();
  };

  const sub = active === null ? period : (trendLabels?.[active] ?? `Point ${active + 1}`);

  return (
    <div
      ref={cardRef}
      tabIndex={0}
      role="group"
      aria-label={`${label}: ${format(value)}, ${rounded > 0 ? "up" : rounded < 0 ? "down" : "unchanged"} ${pctText(Math.abs(rounded))}`}
      onPointerMove={move}
      onPointerDown={move}
      onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
      onKeyDown={onKey}
      onBlur={() => setActive(null)}
      className={`group relative min-w-0 overflow-hidden rounded-xl bg-paper pt-4 text-ink transition-[box-shadow] duration-200 select-none ${ring} ${focus} [@media(hover:hover)]:hover:ring-ink/15 ${className}`}
    >
      <div className="flex items-start justify-between gap-3 px-4">
        <p className={`truncate ${muted}`}>{label}</p>
        {showDelta && (
          <span
            className={cx(
              "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-medium tabular-nums",
              good === null && "bg-ink/[0.05] text-ink-soft",
              good === true && "bg-tulsi/10 text-tulsi",
              good === false && "bg-sindoor/10 text-sindoor",
            )}
          >
            {rounded !== 0 && (
              <svg
                viewBox="0 0 10 10"
                className={cx("h-2 w-2", rounded < 0 && "rotate-180")}
                fill="currentColor"
                aria-hidden
              >
                <path d="M5 1.5 9 7.5H1Z" />
              </svg>
            )}
            {pctText(Math.abs(rounded))}
          </span>
        )}
      </div>

      <p className="mt-1.5 px-4 text-[28px] leading-none font-semibold tracking-[-0.035em] text-ink tabular-nums sm:text-[30px]">
        <motion.span>{text}</motion.span>
      </p>
      <p className={`mt-1.5 truncate px-4 ${muted}`}>{sub}</p>

      <div ref={boxRef} className="mt-3" style={{ height: H }}>
        {n > 1 && (
          <svg
            ref={svgRef}
            width={width}
            height={H}
            role="img"
            aria-label={`${label} trend from ${format(firstTrend)} to ${format(lastTrend)}`}
            className="block overflow-visible"
          >
            <motion.path
              d={line}
              fill="none"
              stroke={color}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={anim ? { pathLength: 0 } : false}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.15 }}
            />
            {/* latest point */}
            <g style={{ opacity: active === null ? 1 : 0, transition: "opacity .15s" }}>
              {anim && (
                <motion.circle
                  cx={lastPt[0]}
                  cy={lastPt[1]}
                  r={3.5}
                  fill={color}
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                  animate={{ scale: [1, 2.8], opacity: [0.4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.8, ease: "easeOut" }}
                />
              )}
              <circle cx={lastPt[0]} cy={lastPt[1]} r={3.5} fill={color} />
            </g>
            {/* scrubber */}
            <motion.g
              initial={false}
              animate={{ opacity: active === null ? 0 : 1 }}
              transition={{ duration: 0.12 }}
            >
              <motion.line
                y1={0}
                y2={H}
                x1={curX}
                x2={curX}
                className="stroke-ink/15"
                strokeDasharray="2 3"
              />
              <motion.circle
                cx={curX}
                cy={curY}
                r={4.5}
                fill={color}
                className="stroke-paper"
                strokeWidth={2}
              />
            </motion.g>
          </svg>
        )}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {active !== null
          ? `${trendLabels?.[active] ?? `Point ${active + 1}`}: ${format(trend[active] ?? 0)}`
          : ""}
      </p>
    </div>
  );
}

export function StatGrid({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`grid gap-3 sm:gap-4 ${className}`}
      style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 210px), 1fr))" }}
    >
      {children}
    </div>
  );
}
