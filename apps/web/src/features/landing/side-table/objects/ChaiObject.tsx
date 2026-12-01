import { PHOTOS } from "./photo-sources";
import { TablePhoto } from "./TablePhoto";

const STEAM = [
  { d: "M14 40 Q6 28 14 18 Q22 8 14 -4", delay: "0ms" },
  { d: "M28 38 Q36 26 28 16 Q20 6 28 -8", delay: "1100ms" },
  { d: "M42 40 Q34 28 42 18 Q50 8 42 -4", delay: "2100ms" },
];

/** Her morning chai in a cutting glass, still steaming. */
export function ChaiObject() {
  return (
    <span className="relative block">
      <svg
        aria-hidden="true"
        viewBox="0 -10 56 52"
        className="absolute bottom-[90%] left-[30%] w-[40%] overflow-visible stroke-ink-soft/70"
        fill="none"
        strokeWidth={2.4}
        strokeLinecap="round"
      >
        {STEAM.map((wisp) => (
          <path
            key={wisp.d}
            d={wisp.d}
            className="st-steam"
            style={{ animationDelay: wisp.delay }}
          />
        ))}
      </svg>
      <TablePhoto photo={PHOTOS.chai} />
    </span>
  );
}
