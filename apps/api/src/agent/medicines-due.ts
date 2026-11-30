import type { AgentContext, Medicine } from "@haalchaal/contracts";

/** A dose counts as due from this long after its time... */
const STILL_DUE_MINUTES = 6 * 60;
/** ...and from this long before it, so an evening call can ask about the 8 pm tablet. */
const COMING_UP_MINUTES = 2 * 60;

const minutesOfDay = (clock: string): number => {
  const [hours = "0", minutes = "0"] = clock.split(":");
  return Number(hours) * 60 + Number(minutes);
};

/**
 * The doses to ask about on a call at `localTime`: those whose time fell in the last six hours or
 * falls in the next two. At 08:05 that is the 8 am doses; at 19:30 it is the 8 pm Metformin only.
 */
export function medicinesDueAt(
  medicines: readonly Medicine[],
  localTime: string,
): AgentContext["medicinesDue"] {
  const now = minutesOfDay(localTime);

  return medicines
    .flatMap((medicine) =>
      medicine.times.map((time) => ({
        medicineId: medicine.id,
        name: `${medicine.name} ${medicine.dose}`,
        time,
      })),
    )
    .filter(({ time }) => {
      const minutesAway = minutesOfDay(time) - now;
      return minutesAway >= -STILL_DUE_MINUTES && minutesAway <= COMING_UP_MINUTES;
    })
    .sort((a, b) => a.time.localeCompare(b.time));
}
