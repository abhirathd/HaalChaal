import { motion } from "motion/react";
import type { CSSProperties } from "react";
import { PHOTOS } from "./photo-sources";
import { TablePhoto } from "./TablePhoto";

/** Where each day's lid sits in the photograph, Monday first, as shares of its width and height. */
const MONDAY_LID = { x: 0.126, y: 0.511 };
const LID_CENTRES = [
  MONDAY_LID,
  { x: 0.253, y: 0.442 },
  { x: 0.385, y: 0.415 },
  { x: 0.511, y: 0.329 },
  { x: 0.633, y: 0.288 },
  { x: 0.761, y: 0.223 },
  { x: 0.882, y: 0.168 },
];

interface PillBoxObjectProps {
  todayIndex: number;
  /** Pressed: today's compartment is ticked off, both morning tablets taken. */
  isOpen: boolean;
}

/** Her weekly pill box. Pressing it ticks off today's lid. */
export function PillBoxObject({ todayIndex, isOpen }: PillBoxObjectProps) {
  const lid = LID_CENTRES[todayIndex] ?? MONDAY_LID;
  const position = { left: `${lid.x * 100}%`, top: `${lid.y * 100}%` } as CSSProperties;

  return (
    <span className="relative block">
      <TablePhoto photo={PHOTOS.pillbox} />
      {isOpen ? (
        <motion.span
          aria-hidden="true"
          style={position}
          className="absolute grid size-[22%] max-w-11 -translate-x-1/2 -translate-y-[120%] place-items-center rounded-full border-2 border-paper bg-tulsi text-paper shadow-md"
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 16 }}
        >
          <svg
            viewBox="0 0 20 20"
            className="w-1/2"
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path d="M4 10.5 l4 4 l8 -9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.span>
      ) : null}
    </span>
  );
}
