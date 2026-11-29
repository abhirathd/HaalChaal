/** A fixed, natural-looking set of bar heights between 0.25 and 1, so the visualizer never flickers. */
export function voiceLevels(count: number): number[] {
  return Array.from({ length: count }, (_unused, index) => {
    const wave = Math.abs(Math.sin(index * 1.7) * Math.cos(index * 0.45));
    return Math.round((0.25 + 0.75 * wave) * 100) / 100;
  });
}
