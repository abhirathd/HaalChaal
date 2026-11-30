// Restyled to HaalChaal tokens from EasyUI.
"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { monotonePath } from "../../lib/dashboard-chart-utils";

/* Hand-written SVG area chart, no chart library. */

export type ChartPoint = { date: number; value: number }; // date = UTC ms
export type AreaChartData = Record<string, ChartPoint[]>;

export interface InteractiveAreaChartProps {
  data?: AreaChartData;
  defaultRange?: string;
  title?: string;
  height?: number;
  className?: string;
  /** Plot area only: no title, range tabs, axes or grid. The hover tooltip stays. */
  compact?: boolean;
  /** Fixed y-axis range [min, max] instead of fitting to the data */
  domain?: [number, number];
  /** Line and fill colour (default var(--neel)); the fill is this colour at low opacity */
  color?: string;
  /** Formats the value in the tooltip and header */
  formatValue?: (value: number) => string;
  /** Formats the date (UTC milliseconds) in the tooltip */
  formatDate?: (ms: number) => string;
}

const N = 72; // every dataset is resampled to N points so ranges can morph 1:1
const FULL_PAD = { t: 8, r: 12, b: 28, l: 48 };
const COMPACT_PAD = { t: 4, r: 4, b: 4, l: 4 };
const TIP_W = 124;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const round2 = (n: number) => Math.round(n * 100) / 100;
const at = (values: readonly number[], index: number) => values[index] ?? 0;

/* ------------------------------- Demo data --------------------------------- */

const DAY = 86_400_000;
const END = Date.UTC(2026, 9, 13);

function rng(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Builds a deterministic series of daily points for demos and tests. */
export function makeSeries(
  n: number,
  seed: number,
  start: number,
  drift: number,
  vol: number,
): ChartPoint[] {
  const random = rng(seed);
  let value = start;
  return Array.from({ length: n }, (_, i) => {
    value += drift + (random() - 0.5) * vol + Math.sin(i / (n / 6)) * vol * 0.15;
    value = Math.max(value, start * 0.4);
    return { date: END - (n - 1 - i) * DAY, value: Math.round(value) };
  });
}

export const DEFAULT_AREA_CHART_DATA: AreaChartData = {
  "7D": makeSeries(7, 11, 11800, 180, 900),
  "30D": makeSeries(30, 7, 9200, 95, 1100),
  "1Y": makeSeries(365, 3, 4200, 28, 700),
};

/* --------------------------------- Maths ----------------------------------- */

// Monotone cubic (Fritsch-Carlson) sample: sparse datasets resample smoothly and never overshoot
function monotoneTangents(values: number[]) {
  const n = values.length;
  const slopes = values.slice(1).map((value, i) => value - at(values, i));
  const tangents = values.map((_, i) => {
    if (i === 0) return slopes[0] ?? 0;
    if (i === n - 1) return slopes[n - 2] ?? 0;
    const before = slopes[i - 1] ?? 0;
    const after = slopes[i] ?? 0;
    return before * after <= 0 ? 0 : (before + after) / 2;
  });
  slopes.forEach((slope, i) => {
    if (slope === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
      return;
    }
    const a = (tangents[i] ?? 0) / slope;
    const b = (tangents[i + 1] ?? 0) / slope;
    const magnitude = a * a + b * b;
    if (magnitude <= 9) return;
    const scale = 3 / Math.sqrt(magnitude);
    tangents[i] = scale * a * slope;
    tangents[i + 1] = scale * b * slope;
  });
  return tangents;
}

function spline(values: number[], pos: number, tangents: number[]) {
  const n = values.length;
  if (n === 1) return at(values, 0);
  const i = Math.min(Math.floor(pos), n - 2);
  const t = pos - i;
  const p1 = at(values, i);
  const p2 = at(values, i + 1);
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * p1 +
    (t3 - 2 * t2 + t) * at(tangents, i) +
    (-2 * t3 + 3 * t2) * p2 +
    (t3 - t2) * at(tangents, i + 1)
  );
}

function niceScale(min: number, max: number, count = 4) {
  const raw = (max - min || 1) / (count - 1);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(v);
  return { lo, hi, ticks };
}

/** A flat series has no height to scale, so give it some room either side of its value. */
function withSpread(min: number, max: number): [number, number] {
  if (min !== max) return [min, max];
  const room = Math.abs(min) * 0.05 || 1;
  return [min - room, max + room];
}

interface Series {
  pts: ChartPoint[];
  ny: number[];
  lo: number;
  hi: number;
  ticks: number[];
}

function buildSeries(pts: ChartPoint[], domain?: [number, number]): Series | null {
  if (pts.length === 0) return null;
  const values = pts.map((point) => point.value);
  const [min, max] = withSpread(
    domain ? domain[0] : Math.min(...values),
    domain ? domain[1] : Math.max(...values),
  );
  const { lo, hi, ticks } = domain
    ? {
        lo: min,
        hi: max,
        ticks: niceScale(min, max).ticks.filter((tick) => tick >= min && tick <= max),
      }
    : niceScale(min, max);
  const tangents = monotoneTangents(values);
  const ny = Array.from({ length: N }, (_, k) =>
    clamp(
      (spline(values, (k / (N - 1)) * (values.length - 1), tangents) - lo) / (hi - lo || 1),
      0,
      1,
    ),
  );
  return { pts, ny, lo, hi, ticks };
}

const defaultValueFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const compactFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});
const defaultDateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const axisFormat = (length: number, isNarrow: boolean) =>
  new Intl.DateTimeFormat(
    "en-US",
    length <= 10
      ? { weekday: "short", timeZone: "UTC" }
      : isNarrow
        ? { month: "numeric", day: "numeric", timeZone: "UTC" }
        : length <= 60
          ? { month: "short", day: "numeric", timeZone: "UTC" }
          : { month: "short", timeZone: "UTC" },
  );

/* -------------------------------- Component -------------------------------- */

interface ChartBodyProps {
  seriesByRange: Record<string, Series>;
  fallback: Series;
  defaultRange: string;
  title: string;
  height: number;
  className: string;
  compact: boolean;
  color: string;
  formatValue: (value: number) => string;
  formatDate: (ms: number) => string;
}

function ChartBody({
  seriesByRange,
  fallback,
  defaultRange,
  title,
  height,
  className,
  compact,
  color,
  formatValue,
  formatDate,
}: ChartBodyProps) {
  const uid = useId().replace(/:/g, "");
  const reduceMotion = useReducedMotion();
  const keys = Object.keys(seriesByRange);
  const pad = compact ? COMPACT_PAD : FULL_PAD;

  const startRange = keys.includes(defaultRange) ? defaultRange : (keys[0] ?? "");
  const [chosenRange, setChosenRange] = useState(startRange);
  // The chosen range can disappear when the data changes; fall back so tabs, labels and values agree
  const range = keys.includes(chosenRange) ? chosenRange : startRange;
  const [hover, setHover] = useState<number | null>(null);
  const [width, setWidth] = useState(0);

  const wrapRef = useRef<HTMLDivElement>(null);
  const m = seriesByRange[range] ?? fallback;
  const fromRef = useRef<number[]>(m.ny);
  const toRef = useRef<number[]>(m.ny);
  const morphControls = useRef<{ stop: () => void } | null>(null);
  const lastHover = useRef(0);

  const morph = useMotionValue(1); // progress between datasets
  const version = useMotionValue(0); // bumps on every range change
  const widthValue = useMotionValue(0);
  const crosshairX = useMotionValue(0);
  const crosshairSpring = useSpring(crosshairX, { stiffness: 520, damping: 42, mass: 0.6 });

  const innerH = height - pad.t - pad.b;
  const bottom = pad.t + innerH;
  const yPx = (n: number) => pad.t + (1 - n) * innerH;
  const shownNormalised = (k: number) => {
    const a = at(fromRef.current, k);
    return a + (at(toRef.current, k) - a) * morph.get();
  };
  const plotPoints = (w: number) => {
    const iw = Math.max(1, w - pad.l - pad.r);
    return Array.from(
      { length: N },
      (_, k) => [pad.l + (k / (N - 1)) * iw, yPx(shownNormalised(k))] as [number, number],
    );
  };
  const sampleY = (frac: number) => {
    const k = clamp(frac, 0, 1) * (N - 1);
    const i = Math.min(Math.floor(k), N - 2);
    const a = shownNormalised(i);
    return yPx(a + (shownNormalised(i + 1) - a) * (k - i));
  };

  const lineD = useTransform([morph, widthValue, version], () => {
    const w = widthValue.get();
    return w ? monotonePath(plotPoints(w)) : "M0 0";
  });
  const areaD = useTransform([morph, widthValue, version], () => {
    const w = widthValue.get();
    if (!w) return "M0 0";
    const points = plotPoints(w);
    const first = points[0];
    const last = points[N - 1];
    if (!first || !last) return "M0 0";
    return `${monotonePath(points)}L${round2(last[0])} ${bottom}L${round2(first[0])} ${bottom}Z`;
  });
  const dotY = useTransform([crosshairSpring, morph, widthValue, version], (latest: number[]) =>
    sampleY((at(latest, 0) - pad.l) / Math.max(1, widthValue.get() - pad.l - pad.r)),
  );
  const tipX = useTransform([crosshairSpring, widthValue], (latest: number[]) =>
    clamp(at(latest, 0) - TIP_W / 2, 0, Math.max(0, at(latest, 1) - TIP_W)),
  );

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const apply = (next: number) => {
      if (next <= 0) return;
      setWidth(next);
      widthValue.set(next);
    };
    apply(Math.round(el.getBoundingClientRect().width || el.offsetWidth || 500));

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) apply(Math.round(entry.contentRect.width));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [widthValue]);

  // A new dataset under the same range key (data changes) morphs from what is on screen
  const changeSeries = (nextKey: string, next: Series) => {
    morphControls.current?.stop();
    const progress = morph.get();
    fromRef.current = fromRef.current.map((a, k) => a + (at(toRef.current, k) - a) * progress);
    toRef.current = next.ny;
    morph.set(0);
    version.set(version.get() + 1);
    morphControls.current = animate(morph, 1, {
      duration: reduceMotion ? 0 : 0.55,
      ease: EASE_IN_OUT,
    });
    setChosenRange(nextKey);
    setHover(null);
  };

  const lastSeries = useRef(m);
  useEffect(() => {
    if (lastSeries.current === m) return;
    lastSeries.current = m;
    changeSeries(range, m);
    // Any new displayed series (new data or a new domain) morphs; a tab click already set
    // lastSeries, so it does not morph twice. changeSeries only reads refs and motion values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m]);

  const len = m.pts.length;
  const crosshairTarget = (index: number) => {
    const iw = Math.max(1, width - pad.l - pad.r);
    return pad.l + (len > 1 ? index / (len - 1) : 0.5) * iw;
  };

  // Keep the marker on the selected sample when the plot width changes
  useEffect(() => {
    const target = crosshairTarget(Math.min(lastHover.current, len - 1));
    crosshairX.set(target);
    crosshairSpring.jump(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, len]);

  const moveTo = (index: number) => {
    const target = crosshairTarget(index);
    crosshairX.set(target);
    if (hover === null) crosshairSpring.jump(target);
    lastHover.current = index;
    setHover(index);
  };
  const onScrub = (event: React.PointerEvent<SVGRectElement>) => {
    const box = event.currentTarget.ownerSVGElement?.getBoundingClientRect();
    if (!box) return;
    const frac = clamp(
      (event.clientX - box.left - pad.l) / Math.max(1, width - pad.l - pad.r),
      0,
      1,
    );
    moveTo(Math.round(frac * (len - 1)));
  };

  const firstPoint = m.pts[0] ?? { date: 0, value: 0 };
  const lastPoint = m.pts[len - 1] ?? firstPoint;
  const shown = m.pts[hover ?? len - 1] ?? lastPoint;
  const tipPoint = m.pts[Math.min(lastHover.current, len - 1)] ?? lastPoint;
  const delta = firstPoint.value === 0 ? 0 : (shown.value - firstPoint.value) / firstPoint.value;
  const isNarrow = width > 0 && width < 380;
  const axis = axisFormat(len, isNarrow);
  const labelCount = isNarrow ? 3 : width < 520 ? 4 : 5;
  const xLabels = [
    ...new Set(
      Array.from({ length: labelCount }, (_, j) => Math.round((j / (labelCount - 1)) * (len - 1))),
    ),
  ];
  const fadeTransition = { duration: reduceMotion ? 0 : 0.15, ease: EASE_OUT };

  return (
    <div className={`w-full ${className}`}>
      {!compact && (
        <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <p className="text-sm text-ink-soft">{title}</p>
            <p className="mt-0.5 text-2xl font-semibold text-ink tabular-nums sm:text-3xl">
              {formatValue(shown.value)}
            </p>
            <p
              className={`mt-1 text-sm tabular-nums ${delta >= 0 ? "text-tulsi" : "text-sindoor"}`}
            >
              {delta >= 0 ? "+" : ""}
              {(delta * 100).toFixed(1)}%{" "}
              <span className="text-ink-soft">
                {hover !== null ? formatDate(shown.date) : `last ${range}`}
              </span>
            </p>
          </div>

          {keys.length > 1 && (
            <div
              role="tablist"
              aria-label="Range"
              className="flex shrink-0 self-start rounded-control border border-line bg-wall p-0.5 sm:self-auto"
            >
              {keys.map((key) => (
                <button
                  key={key}
                  role="tab"
                  type="button"
                  aria-selected={key === range}
                  onClick={() => {
                    const next = seriesByRange[key];
                    if (key !== range && next) {
                      lastSeries.current = next;
                      changeSeries(key, next);
                    }
                  }}
                  className={`relative z-10 rounded-control px-3 py-1 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neel ${
                    key === range ? "text-ink" : "text-ink-soft"
                  }`}
                >
                  {key === range && (
                    <motion.span
                      layoutId={`${uid}-pill`}
                      className="absolute inset-0 -z-10 rounded-control border border-line bg-paper"
                      transition={{ duration: reduceMotion ? 0 : 0.2 }}
                    />
                  )}
                  {key}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <p role="status" className="sr-only">
        {hover === null ? "" : `${formatDate(shown.date)}: ${formatValue(shown.value)}`}
      </p>

      <div ref={wrapRef} className="relative" style={{ height }}>
        {width > 0 && (
          <>
            <svg
              width={width}
              height={height}
              role="img"
              tabIndex={0}
              aria-label={`${title}, last ${range}: from ${formatValue(firstPoint.value)} to ${formatValue(lastPoint.value)}. Use left and right arrow keys to inspect values.`}
              className="block outline-none select-none focus-visible:outline-2 focus-visible:outline-neel"
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                  event.preventDefault();
                  moveTo(
                    clamp((hover ?? len - 1) + (event.key === "ArrowRight" ? 1 : -1), 0, len - 1),
                  );
                } else if (event.key === "Escape") setHover(null);
              }}
              onBlur={() => setHover(null)}
            >
              {!compact && (
                <AnimatePresence>
                  <motion.g
                    key={range}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
                  >
                    {m.ticks.map((tick) => {
                      const y = yPx((tick - m.lo) / (m.hi - m.lo));
                      return (
                        <g key={tick}>
                          <line x1={pad.l} x2={width - pad.r} y1={y} y2={y} stroke="var(--line)" />
                          <text
                            x={pad.l - 10}
                            y={y}
                            textAnchor="end"
                            dominantBaseline="middle"
                            fill="var(--ink-soft)"
                            className="text-xs tabular-nums"
                          >
                            {compactFormat.format(tick)}
                          </text>
                        </g>
                      );
                    })}
                    {xLabels.map((index, j) => (
                      <text
                        key={index}
                        x={pad.l + (index / Math.max(1, len - 1)) * (width - pad.l - pad.r)}
                        y={height - 6}
                        textAnchor={j === 0 ? "start" : j === xLabels.length - 1 ? "end" : "middle"}
                        fill="var(--ink-soft)"
                        className="text-xs"
                      >
                        {axis.format(m.pts[index]?.date ?? 0)}
                      </text>
                    ))}
                  </motion.g>
                </AnimatePresence>
              )}

              <motion.path d={areaD} fill={color} fillOpacity={0.12} />
              <motion.path
                d={lineD}
                fill="none"
                stroke={color}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <motion.g
                initial={false}
                animate={{ opacity: hover !== null ? 1 : 0 }}
                transition={fadeTransition}
                pointerEvents="none"
              >
                <motion.line
                  x1={crosshairSpring}
                  x2={crosshairSpring}
                  y1={pad.t}
                  y2={bottom}
                  stroke={color}
                  strokeOpacity={0.4}
                  strokeDasharray="3 3"
                />
                <motion.circle
                  cx={crosshairSpring}
                  cy={dotY}
                  r={4.5}
                  stroke={color}
                  strokeWidth={2}
                  fill="var(--paper)"
                />
              </motion.g>

              <rect
                x={0}
                y={0}
                width={width}
                height={height}
                fill="transparent"
                style={{ touchAction: "pan-y", cursor: "crosshair" }}
                onPointerMove={onScrub}
                onPointerDown={onScrub}
                onPointerLeave={() => setHover(null)}
              />
            </svg>

            <motion.div
              aria-hidden
              className="pointer-events-none absolute top-0 left-0 rounded-control border border-line bg-paper px-2.5 py-1.5"
              style={{ x: tipX, width: TIP_W }}
              initial={false}
              animate={{ opacity: hover !== null ? 1 : 0 }}
              transition={fadeTransition}
            >
              <p className="text-xs leading-tight text-ink-soft">{formatDate(tipPoint.date)}</p>
              <p className="text-sm font-medium text-ink tabular-nums">
                {formatValue(tipPoint.value)}
              </p>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}

/** Smooth area chart with a scrubbable tooltip. Use `compact` for a small plot inside a card. */
export function InteractiveAreaChart({
  data = DEFAULT_AREA_CHART_DATA,
  defaultRange = "30D",
  title = "Revenue",
  height,
  className = "",
  compact = false,
  domain,
  color = "var(--neel)",
  formatValue = (value: number) => defaultValueFormat.format(value),
  formatDate = (ms: number) => defaultDateFormat.format(ms),
}: InteractiveAreaChartProps) {
  const seriesByRange = useMemo(() => {
    const built: Record<string, Series> = {};
    for (const [key, points] of Object.entries(data)) {
      const series = buildSeries(points, domain);
      if (series) built[key] = series;
    }
    return built;
  }, [data, domain]);

  const fallback = Object.values(seriesByRange)[0];
  if (!fallback) return null;

  return (
    <ChartBody
      seriesByRange={seriesByRange}
      fallback={fallback}
      defaultRange={defaultRange}
      title={title}
      height={height ?? (compact ? 96 : 280)}
      className={className}
      compact={compact}
      color={color}
      formatValue={formatValue}
      formatDate={formatDate}
    />
  );
}

export default InteractiveAreaChart;
