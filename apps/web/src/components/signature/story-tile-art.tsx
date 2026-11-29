import type { TilePattern, TileTint } from "./story-tile-pattern";

const tintClass: Record<TileTint, string> = {
  neel: "bg-neel-soft text-neel",
  tulsi: "bg-tulsi-soft text-tulsi",
  haldi: "bg-haldi-soft text-haldi-ink",
  sindoor: "bg-sindoor-soft text-sindoor",
};

const columns = Array.from({ length: 13 }, (_, index) => index);
const rows = Array.from({ length: 4 }, (_, index) => index);

function Shapes({ pattern }: { pattern: TilePattern }) {
  if (pattern === "lines") {
    return columns.map((column) => (
      <line key={column} x1={column * 10 + 5} y1="0" x2={column * 10 - 5} y2="40" />
    ));
  }
  if (pattern === "dots") {
    return rows.flatMap((row) =>
      columns.map((column) => (
        <circle
          key={`${row}-${column}`}
          cx={column * 10 + (row % 2) * 5}
          cy={row * 10 + 5}
          r="1.6"
          fill="currentColor"
          stroke="none"
        />
      )),
    );
  }
  if (pattern === "waves") {
    return rows.map((row) => (
      <path
        key={row}
        d={`M0 ${row * 10 + 5} q 7.5 -6 15 0 t 15 0 t 15 0 t 15 0 t 15 0 t 15 0 t 15 0 t 15 0`}
      />
    ));
  }
  return rows.flatMap((row) =>
    columns
      .filter((column) => (column + row) % 2 === 0)
      .map((column) => (
        <rect
          key={`${row}-${column}`}
          x={column * 10 + 2}
          y={row * 10 + 2}
          width="6"
          height="6"
          fill="currentColor"
          stroke="none"
        />
      )),
  );
}

/** The block-print motif at the top of a story tile; decorative only. */
export function StoryTileArt({ pattern, tint }: { pattern: TilePattern; tint: TileTint }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 40"
      preserveAspectRatio="xMidYMid slice"
      className={`h-20 w-full rounded-t-[inherit] ${tintClass[tint]}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      opacity="0.85"
    >
      <Shapes pattern={pattern} />
    </svg>
  );
}
