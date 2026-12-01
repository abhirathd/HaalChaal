import { ArtSvg } from "./ArtSvg";

const GARLAND = Array.from({ length: 9 }, (_unused, index) => {
  const t = index / 8;
  return { cx: 42 + t * 56, cy: 92 + Math.sin(t * Math.PI) * 14 };
});

/** A wooden frame holding a sepia photograph from her wedding in Nashik, 1975. */
export function WeddingPhotoArt() {
  return (
    <ArtSvg viewBox="0 0 140 172">
      <path
        d="M70 2 L46 20 M70 2 L94 20"
        fill="none"
        className="stroke-ink-soft"
        strokeWidth={1.4}
      />
      <circle cx="70" cy="2" r="3" className="fill-brass" />
      <rect x="6" y="20" width="128" height="148" rx="4" className="fill-wood" />
      <rect
        x="14"
        y="28"
        width="112"
        height="132"
        rx="2"
        className="fill-wood-deep"
        strokeWidth={1.4}
      />
      <rect x="20" y="34" width="100" height="120" className="fill-paper" strokeWidth={1.2} />
      <rect x="28" y="42" width="84" height="88" className="fill-sepia" strokeWidth={1.2} />
      <g className="fill-sepia-deep stroke-none">
        <circle cx="54" cy="70" r="9" />
        <path d="M44 64 Q54 50 66 62 Q60 58 54 59 Q48 59 44 64Z" />
        <path d="M40 130 L42 92 Q54 80 66 92 L68 130Z" />
        <circle cx="86" cy="72" r="8.5" />
        <path d="M74 76 Q86 54 98 76 Q96 92 102 130 L70 130 Q76 96 74 76Z" opacity={0.85} />
      </g>
      {GARLAND.map((flower) => (
        <circle
          key={flower.cx}
          cx={flower.cx}
          cy={flower.cy}
          r="3.6"
          className="fill-marigold"
          strokeWidth={1}
        />
      ))}
      <text
        x="70"
        y="149"
        textAnchor="middle"
        className="fill-ink-soft stroke-none font-hand text-[12px]"
      >
        Nashik, 1975
      </text>
    </ArtSvg>
  );
}
