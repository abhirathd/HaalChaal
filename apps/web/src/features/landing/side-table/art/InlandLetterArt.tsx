import { ArtSvg } from "./ArtSvg";

/** A pale blue aerogramme from Aai, addressed to her son abroad. */
export function InlandLetterArt({ addressee, city }: { addressee: string; city: string }) {
  return (
    <ArtSvg viewBox="0 0 180 116">
      <rect x="6" y="8" width="168" height="102" rx="3" className="fill-aerogramme" />
      <path
        d="M6 8 L90 58 L174 8"
        fill="none"
        className="stroke-ink-soft"
        strokeWidth={1.4}
        opacity={0.6}
      />
      <rect x="136" y="16" width="28" height="32" className="fill-paper" strokeDasharray="2 2.4" />
      <rect x="140" y="20" width="20" height="24" className="fill-haldi" strokeWidth={1.2} />
      <circle cx="150" cy="30" r="5" className="fill-neel" strokeWidth={1.2} />
      <circle
        cx="128"
        cy="40"
        r="14"
        fill="none"
        className="stroke-neel"
        strokeWidth={1.4}
        opacity={0.6}
      />
      <text x="20" y="74" className="fill-neel stroke-none font-hand text-[13px]">
        {addressee}
      </text>
      <text x="20" y="92" className="fill-neel stroke-none font-hand text-[13px]">
        {city}
      </text>
      <path
        d="M18 78 L120 78 M18 96 L120 96"
        className="stroke-ink-soft"
        strokeWidth={0.8}
        opacity={0.5}
      />
    </ArtSvg>
  );
}
