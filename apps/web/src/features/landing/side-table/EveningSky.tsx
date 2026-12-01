import type { CSSProperties } from "react";

/** Fixed star positions, so the sky looks the same on every visit and never shifts layout. */
const STARS = Array.from({ length: 42 }, (_unused, index) => {
  const seed = Math.sin(index * 12.9898) * 43758.5453;
  const random = seed - Math.floor(seed);
  const secondSeed = Math.sin(index * 78.233) * 12345.678;
  const secondRandom = secondSeed - Math.floor(secondSeed);
  return {
    left: `${(random * 100).toFixed(2)}%`,
    top: `${(secondRandom * 62).toFixed(2)}%`,
    size: index % 5 === 0 ? 3 : 2,
    twinkle: `${2 + (index % 4) * 0.8}s`,
    delay: `${(index % 7) * 300}ms`,
  };
});

/** Rohan's evening sky over the hero once the diya is lit. Decorative only. */
export function EveningSky() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {STARS.map((star) => (
        <span
          key={`${star.left}-${star.top}`}
          className="st-star absolute rounded-full bg-paper"
          style={
            {
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              "--twinkle": star.twinkle,
              "--delay": star.delay,
            } as CSSProperties
          }
        />
      ))}
      <div className="absolute top-[9%] right-[30%] size-14 rounded-full shadow-[inset_-12px_-6px_0_0_var(--paper)]" />
    </div>
  );
}
