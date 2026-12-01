import { ArtSvg } from "./ArtSvg";

const FLOWER_COUNT = 26;

const FLOWERS = Array.from({ length: FLOWER_COUNT }, (_unused, index) => {
  const t = index / (FLOWER_COUNT - 1);
  return {
    cx: 10 + t * 580,
    cy: 12 + Math.sin(t * Math.PI) * 58,
    isDeep: index % 3 === 1,
    hasLeaf: index % 4 === 2,
  };
});

/** A marigold toran strung across the top of the room. Decorative, and it sways a little. */
export function MarigoldGarland() {
  return (
    <ArtSvg viewBox="0 0 600 110" className="st-sway">
      <path d="M10 12 Q300 132 590 12" fill="none" className="stroke-ink-soft" strokeWidth={1.2} />
      {FLOWERS.map((flower) => (
        <g key={flower.cx}>
          {flower.hasLeaf ? (
            <path
              d={`M${flower.cx} ${flower.cy + 6} q-6 16 0 26 q6 -10 0 -26Z`}
              className="fill-leaf"
              strokeWidth={1.4}
            />
          ) : null}
          <circle
            cx={flower.cx}
            cy={flower.cy}
            r="11"
            className={flower.isDeep ? "fill-marigold-deep" : "fill-marigold"}
            strokeWidth={1.6}
          />
          <circle cx={flower.cx} cy={flower.cy} r="4" className="fill-haldi" strokeWidth={1.2} />
        </g>
      ))}
    </ArtSvg>
  );
}
