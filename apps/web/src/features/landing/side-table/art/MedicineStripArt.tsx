import { ArtSvg } from "./ArtSvg";

const BLISTERS = Array.from({ length: 10 }, (_unused, index) => ({
  cx: 30 + (index % 5) * 24,
  cy: index < 5 ? 34 : 60,
  isEmpty: index >= 3,
}));

/** A Metformin blister strip with only three tablets left, so a refill is due. */
export function MedicineStripArt() {
  return (
    <ArtSvg viewBox="0 0 160 96">
      <rect x="8" y="14" width="144" height="72" rx="9" className="fill-steel-deep" />
      <rect x="8" y="10" width="144" height="72" rx="9" className="fill-steel" />
      {BLISTERS.map((blister) =>
        blister.isEmpty ? (
          <g key={`${blister.cx}-${blister.cy}`}>
            <circle
              cx={blister.cx}
              cy={blister.cy}
              r="8.5"
              className="fill-steel-deep"
              opacity={0.45}
            />
            <path
              d={`M${blister.cx - 5} ${blister.cy - 2} l4 3 l3 -4 l3 5`}
              fill="none"
              className="stroke-paper"
              strokeWidth={1.4}
            />
          </g>
        ) : (
          <circle
            key={`${blister.cx}-${blister.cy}`}
            cx={blister.cx}
            cy={blister.cy}
            r="8.5"
            className="fill-paper"
          />
        ),
      )}
      <text
        x="80"
        y="78"
        textAnchor="middle"
        className="fill-ink-soft stroke-none font-sans text-[9px] font-semibold"
      >
        METFORMIN 500
      </text>
      <circle cx="146" cy="14" r="13" className="fill-haldi" />
      <text
        x="146"
        y="18.5"
        textAnchor="middle"
        className="fill-ink stroke-none font-sans text-[12px] font-semibold"
      >
        3
      </text>
    </ArtSvg>
  );
}
