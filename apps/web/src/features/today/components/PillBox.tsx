import type { MedicineDose, MedicineStatus } from "@haalchaal/contracts";
import { Check, CircleHelp, Clock, X } from "lucide-react";
import { formatClock } from "@/lib/format";
import { cn } from "@/lib/utils";

const STATUS: Record<MedicineStatus, { label: string; Icon: typeof Check; className: string }> = {
  taken: { label: "Taken", Icon: Check, className: "bg-tulsi-soft text-tulsi border-tulsi/30" },
  not_taken: {
    label: "Not taken",
    Icon: X,
    className: "bg-sindoor-soft text-sindoor border-sindoor/40",
  },
  unclear: {
    label: "Unclear",
    Icon: CircleHelp,
    className: "bg-haldi-soft text-haldi-ink border-dashed border-haldi",
  },
  pending: { label: "Due later", Icon: Clock, className: "bg-paper text-ink-soft border-line" },
};

function groupBySlot(medicines: MedicineDose[]) {
  const slots = new Map<string, MedicineDose[]>();
  for (const dose of medicines) {
    slots.set(dose.dueAt, [...(slots.get(dose.dueAt) ?? []), dose]);
  }
  return [...slots.entries()].sort(([a], [b]) => a.localeCompare(b));
}

/**
 * Today's medicines drawn as a pill organiser: one compartment per time of day.
 * This is the page's signature element; keep the rest of the page quiet around it.
 */
export function PillBox({ medicines }: { medicines: MedicineDose[] }) {
  if (medicines.length === 0) {
    return <p className="text-ink-soft">No medicines are set up yet. Add them in Settings.</p>;
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-3 rounded-xl bg-neel-soft/60 p-3">
      {groupBySlot(medicines).map(([time, doses]) => (
        <section
          key={time}
          aria-label={`Medicines due at ${formatClock(time)}`}
          className="rounded-lg bg-paper p-3 shadow-[inset_0_2px_6px_rgb(30_43_47/0.08)]"
        >
          <h3 className="font-sans text-sm font-medium text-ink-soft">{formatClock(time)}</h3>
          <ul className="mt-2 space-y-2">
            {doses.map((dose) => {
              const { label, Icon, className } = STATUS[dose.status];
              return (
                <li
                  key={`${dose.medicineId}-${dose.dueAt}`}
                  className={cn("flex items-start gap-2 rounded-md border px-2.5 py-2", className)}
                >
                  <Icon aria-hidden className="mt-1 size-4 shrink-0" />
                  <span className="leading-snug">
                    <span className="block font-medium text-ink">
                      {dose.name} {dose.dose}
                    </span>
                    <span className="text-sm">
                      {label}
                      {dose.unverified && " (unverified)"}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
