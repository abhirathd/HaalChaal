import { cn } from "@/lib/utils";
import { ArtSvg } from "./ArtSvg";

const DIAL_HOLES = Array.from({ length: 10 }, (_unused, index) => {
  const angle = ((index * 28 - 200) * Math.PI) / 180;
  return { cx: 80 + Math.cos(angle) * 17, cy: 88 + Math.sin(angle) * 17 };
});

/** Aai's old rotary phone in block-print indigo. It rings in short bursts while `isRinging`. */
export function PhoneArt({ isRinging }: { isRinging: boolean }) {
  return (
    <ArtSvg viewBox="0 0 160 132">
      <g className={cn(isRinging && "st-ring-lines")} opacity={isRinging ? undefined : 0}>
        <path d="M8 26 Q2 18 8 10" fill="none" />
        <path d="M16 30 Q8 18 16 6" fill="none" />
        <path d="M152 26 Q158 18 152 10" fill="none" />
        <path d="M144 30 Q152 18 144 6" fill="none" />
      </g>
      <g className={cn(isRinging && "st-ringing")}>
        <path
          d="M20 112 L32 60 Q34 50 46 50 L114 50 Q126 50 128 60 L140 112 Q141 120 132 120 L28 120 Q19 120 20 112Z"
          className="fill-neel"
        />
        <path d="M30 104 L130 104" className="stroke-neel-soft" opacity={0.35} />
        <path
          d="M14 42 Q14 22 34 22 L126 22 Q146 22 146 42 L146 47 Q146 54 138 54 L121 54 Q114 54 114 47 L114 40 L46 40 L46 47 Q46 54 39 54 L22 54 Q14 54 14 47Z"
          className="fill-neel"
        />
        <path d="M36 28 L124 28" className="stroke-neel-soft" opacity={0.45} />
        <circle cx="80" cy="88" r="25" className="fill-paper" />
        {DIAL_HOLES.map((hole, index) => (
          <circle key={index} cx={hole.cx} cy={hole.cy} r="4" className="fill-neel-soft" />
        ))}
        <circle cx="80" cy="88" r="8" className="fill-haldi" />
        <path d="M104 74 L110 70" />
      </g>
      <path d="M139 106 C158 108 150 122 158 128" fill="none" />
    </ArtSvg>
  );
}
