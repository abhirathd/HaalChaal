import { AnimatePresence, motion } from "motion/react";
import { thaneDateParts } from "../thane-date";
import { PHOTOS } from "./photo-sources";
import { TablePhoto } from "./TablePhoto";

interface CalendarObjectProps {
  now: Date;
  /** Lifted, the page shows tomorrow's call instead of today's date. */
  isFlipped: boolean;
}

/** A shop calendar with today's date in Thane printed on its blank page. */
export function CalendarObject({ now, isFlipped }: CalendarObjectProps) {
  const { day, month, weekday } = thaneDateParts(now);

  return (
    <span className="[container-type:inline-size] relative block">
      <TablePhoto photo={PHOTOS.calendar} />
      <span className="absolute inset-x-[6%] top-[19%] text-center font-display text-[12cqw] leading-none font-bold text-print-cream">
        Thane
      </span>
      <span className="absolute top-[40%] bottom-[9%] left-[10%] w-[87%] [perspective:400px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isFlipped ? "tomorrow" : "today"}
            className="flex h-full origin-top flex-col items-center justify-center text-print-ink"
            initial={{ rotateX: -70, opacity: 0 }}
            animate={{ rotateX: 0, opacity: 1 }}
            exit={{ rotateX: 70, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {isFlipped ? (
              <>
                <span className="font-hand text-[13cqw] leading-tight text-print-neel">
                  Tomorrow
                </span>
                <span className="font-display text-[26cqw] leading-none font-bold">8:05</span>
                <span className="text-[11cqw]">am call</span>
              </>
            ) : (
              <>
                <span className="text-[11cqw] leading-tight">{month}</span>
                <span className="font-display text-[44cqw] leading-none font-bold">{day}</span>
                <span className="text-[11cqw]">{weekday}</span>
              </>
            )}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}
