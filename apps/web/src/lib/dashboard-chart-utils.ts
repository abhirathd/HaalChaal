// Restyled to HaalChaal tokens from EvilCharts. No colours live here; typed for strict mode.
export const pctText = (x: number) => `${Math.abs(x) >= 10 ? Math.round(x) : x.toFixed(1)}%`;

/** A value sampled at a timestamp (UTC ms) */
export interface TimestampedPoint {
  t: number;
  v: number;
}

/** Smooth monotone cubic through points (never overshoots the data) */
export function monotonePath(p: [number, number][]): string {
  const n = p.length;
  const first = p[0];
  if (!first) return "";
  if (n === 1) return `M${first[0].toFixed(2)} ${first[1].toFixed(2)}`;
  const dx: number[] = new Array<number>(n - 1).fill(0);
  const m: number[] = new Array<number>(n - 1).fill(0);
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = p[i] ?? first;
    const [x1, y1] = p[i + 1] ?? first;
    dx[i] = x1 - x0;
    m[i] = (y1 - y0) / (dx[i] || 1e-9);
  }
  const t: number[] = new Array<number>(n).fill(0);
  t[0] = m[0] ?? 0;
  t[n - 1] = m[n - 2] ?? 0;
  for (let i = 1; i < n - 1; i++) {
    const prev = m[i - 1] ?? 0;
    const next = m[i] ?? 0;
    t[i] = prev * next <= 0 ? 0 : (prev + next) / 2;
  }
  for (let i = 0; i < n - 1; i++) {
    const slope = m[i] ?? 0;
    if (slope === 0) {
      t[i] = 0;
      t[i + 1] = 0;
      continue;
    }
    const a = (t[i] ?? 0) / slope;
    const b = (t[i + 1] ?? 0) / slope;
    const s = a * a + b * b;
    if (s > 9) {
      const k = 3 / Math.sqrt(s);
      t[i] = k * a * slope;
      t[i + 1] = k * b * slope;
    }
  }
  let d = `M${first[0].toFixed(2)} ${first[1].toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = p[i] ?? first;
    const [x1, y1] = p[i + 1] ?? first;
    const h = (dx[i] ?? 0) / 3;
    const t0 = t[i] ?? 0;
    const t1 = t[i + 1] ?? 0;
    d += `C${(x0 + h).toFixed(2)} ${(y0 + t0 * h).toFixed(2)} ${(x1 - h).toFixed(2)} ${(y1 - t1 * h).toFixed(2)} ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  }
  return d;
}

/** Linear interpolation of the stream at time t (clamped to the data) */
export function valueAt(buf: TimestampedPoint[], t: number): number | null {
  const n = buf.length;
  const first = buf[0];
  const last = buf[n - 1];
  if (!first || !last) return null;
  if (t <= first.t) return first.v;
  if (t >= last.t) return last.v;
  let lo = 0,
    hi = n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if ((buf[mid]?.t ?? 0) <= t) lo = mid;
    else hi = mid;
  }
  const a = buf[lo] ?? first,
    b = buf[hi] ?? last;
  return a.v + ((t - a.t) / (b.t - a.t || 1)) * (b.v - a.v);
}

export function visibleExtent(buf: TimestampedPoint[], tEnd: number, win: number) {
  const tStart = tEnd - win;
  let min = Infinity,
    max = -Infinity;
  const edge = [valueAt(buf, tStart), valueAt(buf, tEnd)];
  for (const v of edge)
    if (v !== null) {
      min = Math.min(min, v);
      max = Math.max(max, v);
    }
  for (const p of buf)
    if (p.t > tStart && p.t <= tEnd) {
      min = Math.min(min, p.v);
      max = Math.max(max, p.v);
    }
  return { min, max };
}

export function buildFrame(
  buf: TimestampedPoint[],
  tEnd: number,
  win: number,
  dom: { lo: number; hi: number },
  g: { l: number; t: number; iw: number; ih: number },
) {
  const tStart = tEnd - win;
  const span = dom.hi - dom.lo || 1;
  const X = (t: number) => g.l + ((t - tStart) / win) * g.iw;
  const Y = (v: number) => g.t + g.ih - ((v - dom.lo) / span) * g.ih;
  const pts: [number, number][] = [];
  const v0 = valueAt(buf, tStart);
  if (v0 !== null && (buf[0]?.t ?? Infinity) <= tStart) pts.push([g.l, Y(v0)]);
  for (const p of buf) if (p.t > tStart && p.t < tEnd) pts.push([X(p.t), Y(p.v)]);
  const vh = valueAt(buf, tEnd);
  let head: { x: number; y: number } | null = null;
  if (vh !== null) {
    head = { x: g.l + g.iw, y: Y(vh) };
    pts.push([head.x, head.y]);
  }
  const line = pts.length > 1 ? monotonePath(pts) : "";
  const base = g.t + g.ih;
  const firstPoint = pts[0];
  const lastPoint = pts[pts.length - 1];
  const area =
    line && firstPoint && lastPoint
      ? `${line}L${lastPoint[0].toFixed(2)} ${base}L${firstPoint[0].toFixed(2)} ${base}Z`
      : "";
  return { line, area, head, tStart };
}
