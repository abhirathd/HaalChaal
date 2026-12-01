import { motion } from "motion/react";
import { ArtSvg } from "./ArtSvg";

const DAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"];
/** Translucent coloured lids, like the plastic organisers sold at every chemist. */
const LID_FILLS = [
  "fill-marigold",
  "fill-aerogramme",
  "fill-leaf",
  "fill-brass",
  "fill-chai",
  "fill-aerogramme",
  "fill-marigold-deep",
];
const LID_WIDTH = 26;
const LID_GAP = 29;
const FIRST_LID_X = 12;

interface PillBoxArtProps {
  todayIndex: number;
  /** Today's lid is open, showing the two morning tablets ticked off. */
  isOpen: boolean;
}

/** A steel seven-day pill box. Today's compartment opens to show the morning tablets, taken. */
export function PillBoxArt({ todayIndex, isOpen }: PillBoxArtProps) {
  return (
    <ArtSvg viewBox="0 -30 220 104">
      <rect x="4" y="14" width="212" height="56" rx="11" className="fill-steel-deep" />
      <rect x="4" y="10" width="212" height="54" rx="11" className="fill-steel" />
      {DAY_LETTERS.map((letter, index) => {
        const x = FIRST_LID_X + index * LID_GAP;
        const isToday = index === todayIndex;
        return (
          <g key={index}>
            {isToday ? (
              <g>
                <rect x={x} y="16" width={LID_WIDTH} height="42" rx="5" className="fill-wall" />
                <ellipse cx={x + 9} cy="34" rx="5" ry="3.4" className="fill-paper" />
                <circle cx={x + 17} cy="44" r="4" className="fill-haldi" />
              </g>
            ) : null}
            <motion.g
              style={{ transformOrigin: `${x + LID_WIDTH / 2}px 16px`, transformBox: "view-box" }}
              animate={isToday && isOpen ? { scaleY: -0.35 } : { scaleY: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
            >
              <rect
                x={x}
                y="16"
                width={LID_WIDTH}
                height="42"
                rx="6"
                className={LID_FILLS[index]}
                opacity={0.78}
              />
              <rect
                x={x + 8}
                y="12"
                width="10"
                height="6"
                rx="2"
                className={LID_FILLS[index]}
                strokeWidth={1.4}
              />
              <path
                d={`M${x + 5} 22 L${x + 5} 50`}
                className="stroke-paper"
                opacity={0.6}
                strokeWidth={2}
              />
              <text
                x={x + LID_WIDTH / 2}
                y="42"
                textAnchor="middle"
                className="fill-ink stroke-none font-sans text-[13px] font-semibold"
              >
                {letter}
              </text>
            </motion.g>
          </g>
        );
      })}
      {isOpen ? (
        <motion.g
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.25, type: "spring", stiffness: 300, damping: 16 }}
          style={{
            transformOrigin: `${FIRST_LID_X + todayIndex * LID_GAP + 13}px -12px`,
            transformBox: "view-box",
          }}
        >
          <circle
            cx={FIRST_LID_X + todayIndex * LID_GAP + 13}
            cy="-12"
            r="12"
            className="fill-tulsi"
          />
          <path
            d={`M${FIRST_LID_X + todayIndex * LID_GAP + 7} -12 l4 4 l8 -9`}
            fill="none"
            className="stroke-paper"
            strokeWidth={3}
          />
        </motion.g>
      ) : null}
    </ArtSvg>
  );
}
