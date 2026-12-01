import { motion } from "motion/react";
import { thaneDateParts } from "../thane-date";

interface CalendarArtProps {
  now: Date;
  /** The page is lifted to show tomorrow's call time underneath. */
  isFlipped: boolean;
}

/** A shop calendar on the wall, showing today's date in Thane. Lifting the page shows tomorrow. */
export function CalendarArt({ now, isFlipped }: CalendarArtProps) {
  const { day, month, weekday } = thaneDateParts(now);

  return (
    <div aria-hidden="true" className="relative [perspective:600px]">
      <div className="mx-auto h-3 w-3 rounded-full border-2 border-ink bg-brass" />
      <div className="mx-auto -mt-0.5 h-3 w-14 border-x-2 border-t-2 border-ink/50 [clip-path:polygon(50%_0,100%_100%,0_100%)]" />
      <div className="overflow-hidden rounded-[6px] border-2 border-ink bg-paper">
        <div className="bg-neel px-2 py-1 text-center font-display text-[0.7rem] leading-tight font-bold text-paper">
          Thane
        </div>
        <div className="relative">
          <div className="flex flex-col items-center px-2 pt-1 pb-2">
            <span className="font-hand text-[0.8rem] leading-tight text-neel">Tomorrow</span>
            <span className="font-display text-[1.5rem] leading-none font-bold text-ink">8:05</span>
            <span className="text-[0.7rem] text-ink-soft">am call</span>
          </div>
          <motion.div
            className="absolute inset-0 flex origin-top flex-col items-center bg-paper px-2 pt-1 pb-2"
            animate={isFlipped ? { rotateX: 100, opacity: 0 } : { rotateX: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 160, damping: 20 }}
          >
            <span className="text-[0.7rem] leading-tight text-ink-soft">{month}</span>
            <span className="font-display text-[2.4rem] leading-none font-bold text-ink">
              {day}
            </span>
            <span className="text-[0.7rem] text-ink-soft">{weekday}</span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
