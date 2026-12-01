import { ArtSvg } from "./ArtSvg";

const MODAKS = [
  { x: 44, y: 66 },
  { x: 72, y: 70 },
  { x: 100, y: 66 },
  { x: 128, y: 70 },
  { x: 58, y: 44 },
  { x: 86, y: 46 },
  { x: 114, y: 44 },
  { x: 86, y: 22 },
];

/** One modak: a dumpling with a pointed top and pleats down its sides. */
function Modak({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M0 -24 C4 -14 16 -4 16 6 C16 14 8 18 0 18 C-8 18 -16 14 -16 6 C-16 -4 -4 -14 0 -24Z"
        className="fill-paper"
      />
      <path
        d="M0 -20 L0 16 M-7 -10 Q-10 4 -6 16 M7 -10 Q10 4 6 16"
        fill="none"
        className="stroke-ink-soft"
        strokeWidth={1.4}
      />
    </g>
  );
}

/** A steel plate of modaks on a banana leaf, as she makes them for Ganpati. */
export function ModaksArt() {
  return (
    <ArtSvg viewBox="0 -6 172 112">
      <ellipse cx="86" cy="90" rx="82" ry="16" className="fill-steel-deep" />
      <ellipse cx="86" cy="86" rx="82" ry="16" className="fill-steel" />
      <path d="M22 86 Q86 60 150 84 Q86 100 22 86Z" className="fill-leaf" />
      <path
        d="M26 86 Q86 76 146 84"
        fill="none"
        className="stroke-paper"
        opacity={0.6}
        strokeWidth={1.4}
      />
      {MODAKS.map((modak) => (
        <Modak key={`${modak.x}-${modak.y}`} x={modak.x} y={modak.y} />
      ))}
    </ArtSvg>
  );
}
