import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { initialsOf } from "./people-shuffle-initials";

interface PersonProps {
  id: string;
  name: string;
  detail: string;
  alerted: boolean;
  disabled?: boolean;
  isArcing: boolean;
  onPress: () => void;
}

const spring = { type: "spring", stiffness: 420, damping: 32 } as const;

/** One person as a button; the whole row travels between groups with a spring. */
export function PeopleShufflePerson({
  id,
  name,
  detail,
  alerted,
  disabled,
  isArcing,
  onPress,
}: PersonProps) {
  const action = alerted ? "Press to stop alerting." : "Press to start alerting.";
  return (
    <motion.li layout layoutId={`person-${id}`} transition={spring} className="list-none">
      <motion.button
        type="button"
        data-person-id={id}
        disabled={disabled}
        onClick={onPress}
        aria-label={`${name}, ${alerted ? "alerted" : "not alerted"}. ${action}`}
        initial={false}
        animate={{ y: isArcing ? [0, -16, 0] : 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="flex min-h-11 w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-wall focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neel disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-medium",
            alerted ? "bg-tulsi-soft text-tulsi ring-2 ring-tulsi" : "bg-line text-ink-soft",
          )}
        >
          {initialsOf(name)}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium text-ink">{name}</span>
          <span className="truncate text-xs text-ink-soft">{detail}</span>
        </span>
      </motion.button>
    </motion.li>
  );
}
