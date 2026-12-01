import { ArtSvg } from "./ArtSvg";

/** A brass diya. Lit, it flickers and glows; unlit, only the wick shows. */
export function DiyaArt({ isLit }: { isLit: boolean }) {
  return (
    <ArtSvg viewBox="0 -40 132 132">
      {isLit ? (
        <>
          <circle
            cx="104"
            cy="16"
            r="40"
            className="st-glow fill-flame stroke-none"
            opacity={0.6}
            filter="blur(14px)"
          />
          <path
            d="M104 -14 C112 0 116 12 110 22 C106 28 100 28 97 22 C92 12 98 2 104 -14Z"
            className="st-flame fill-flame"
          />
          <path
            d="M104 4 C107 10 108 16 105 21 C103 23 101 22 100 20 C98 15 101 10 104 4Z"
            className="st-flame fill-paper stroke-none"
          />
        </>
      ) : null}
      <path d="M103 24 L104 30" strokeWidth={3} />
      <ellipse cx="60" cy="84" rx="26" ry="6" className="fill-brass-deep" />
      <path d="M44 72 L76 72 L72 84 L48 84Z" className="fill-brass-deep" />
      <path
        d="M10 44 Q12 74 60 78 Q96 76 104 52 L118 34 Q104 34 96 42 Q60 38 10 44Z"
        className="fill-brass"
      />
      <path d="M18 50 Q60 46 92 48" fill="none" className="stroke-brass-deep" />
      <path d="M26 60 Q60 66 88 58" fill="none" className="stroke-paper" opacity={0.5} />
    </ArtSvg>
  );
}
