import { ArtSvg } from "./ArtSvg";

/** A carved wooden block-print stamp, its face wet with indigo ink. */
export function StampArt() {
  return (
    <ArtSvg viewBox="0 0 120 132">
      <circle cx="60" cy="20" r="16" className="fill-wood" />
      <path d="M50 18 Q60 10 70 18" fill="none" className="stroke-paper" opacity={0.5} />
      <path d="M52 34 L50 62 L70 62 L68 34Z" className="fill-wood" />
      <rect x="14" y="62" width="92" height="42" rx="5" className="fill-wood" />
      <path d="M22 72 Q40 66 60 72 Q80 78 98 72" fill="none" className="stroke-wood-deep" />
      <path d="M22 86 Q40 80 60 86 Q80 92 98 86" fill="none" className="stroke-wood-deep" />
      <path
        d="M14 104 L106 104 L106 112 Q100 118 94 112 Q88 118 82 112 Q76 118 70 112 Q64 118 58 112 Q52 118 46 112 Q40 118 34 112 Q28 118 22 112 Q18 116 14 112Z"
        className="fill-neel"
      />
    </ArtSvg>
  );
}
