/**
 * A generated grayscale "print" (a lamp glow with ripples) used as the source for the halftone
 * band, since the demo has no family photographs. Grays only; the shader applies our colours.
 */
export function buildPatternImage(width: number, height: number): string {
  const centreX = width * 0.38;
  const centreY = height * 0.55;
  const rings = Array.from({ length: 9 }, (_unused, index) => {
    const radius = 40 + index * 46;
    const gray = 30 + index * 5;
    return `<circle cx="${centreX}" cy="${centreY}" r="${radius}" fill="none" stroke="hsl(0 0% ${gray}%)" stroke-width="${6 + index}"/>`;
  }).join("");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<defs><radialGradient id="glow" cx="${centreX}" cy="${centreY}" r="${width * 0.45}" gradientUnits="userSpaceOnUse">` +
    `<stop offset="0" stop-color="hsl(0 0% 96%)"/><stop offset="0.35" stop-color="hsl(0 0% 62%)"/>` +
    `<stop offset="1" stop-color="hsl(0 0% 10%)"/></radialGradient></defs>` +
    `<rect width="${width}" height="${height}" fill="url(#glow)"/>${rings}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
