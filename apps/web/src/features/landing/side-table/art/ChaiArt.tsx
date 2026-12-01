import { ArtSvg } from "./ArtSvg";

const STEAM = [
  { d: "M36 30 Q30 20 36 12 Q42 4 36 -4", delay: "0ms" },
  { d: "M46 28 Q52 18 46 10 Q40 2 46 -8", delay: "1100ms" },
  { d: "M56 30 Q50 20 56 12 Q62 4 56 -4", delay: "2100ms" },
];

/** A cutting-chai glass on a saucer, still steaming. */
export function ChaiArt() {
  return (
    <ArtSvg viewBox="0 -12 92 132">
      {STEAM.map((wisp) => (
        <path
          key={wisp.d}
          d={wisp.d}
          fill="none"
          className="st-steam stroke-ink-soft"
          strokeWidth={2}
          style={{ animationDelay: wisp.delay }}
        />
      ))}
      <ellipse cx="46" cy="110" rx="42" ry="9" className="fill-steel-deep" />
      <ellipse cx="46" cy="107" rx="42" ry="9" className="fill-steel" />
      <ellipse cx="46" cy="106" rx="26" ry="4.5" className="fill-steel-deep" opacity={0.35} />
      <path d="M22 40 L70 40 L63 104 L29 104Z" className="fill-paper" opacity={0.92} />
      <path d="M24.5 54 L67.5 54 L63 104 L29 104Z" className="fill-chai" />
      <ellipse cx="46" cy="54" rx="21.5" ry="3.8" className="fill-haldi" opacity={0.75} />
      {[32, 39, 46, 53, 60].map((x) => (
        <path
          key={x}
          d={`M${x} 44 L${x + (x - 46) * -0.12} 100`}
          className="stroke-paper"
          opacity={0.45}
          strokeWidth={1.6}
        />
      ))}
      <ellipse cx="46" cy="40" rx="24" ry="4.4" className="fill-paper" opacity={0.9} />
      <path d="M22 40 L29 104 L63 104 L70 40" fill="none" />
    </ArtSvg>
  );
}
