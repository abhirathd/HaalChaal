/** Share of the plan's minutes used, from 0 to 100. A plan with no minutes shows nothing used. */
export function minutesUsedPercent(minutesUsed: number, minutesIncluded: number): number {
  if (minutesIncluded <= 0) return 0;
  return Math.min(100, Math.round((minutesUsed / minutesIncluded) * 100));
}
