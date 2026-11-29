import type { Medicine } from "@haalchaal/contracts";
import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatClock } from "@/lib/format";
import { describeStock } from "../logic/medicineForm";

interface MedicineRowProps {
  medicine: Medicine;
  onEdit: () => void;
  onDelete: () => void;
}

/** One medicine: what it is, when she takes it, how much is left, and who refills it. */
export function MedicineRow({ medicine, onEdit, onDelete }: MedicineRowProps) {
  const isRunningLow = medicine.stockUnits / medicine.times.length < 3;

  return (
    <li className="flex flex-wrap items-start justify-between gap-3 p-4">
      <div className="space-y-1">
        <p className="flex flex-wrap items-center gap-2">
          <span className="text-lg font-semibold">{medicine.name}</span>
          <span className="text-ink-soft">{medicine.dose}</span>
          {medicine.critical && <Badge variant="urgent">Critical</Badge>}
        </p>
        <p className="text-ink-soft">{medicine.times.map(formatClock).join(", ")}</p>
        <p className={isRunningLow ? "font-medium text-haldi-ink" : "text-ink-soft"}>
          {describeStock(medicine.stockUnits, medicine.times.length)}
          {isRunningLow && ", refill soon"}
        </p>
        {medicine.chemist && (
          <p className="text-ink-soft">
            Chemist: {medicine.chemist.name}, {medicine.chemist.phone}
          </p>
        )}
      </div>
      <div className="flex gap-1">
        <Button
          variant="ghost"
          className="h-11"
          aria-label={`Edit ${medicine.name}`}
          onClick={onEdit}
        >
          <Pencil aria-hidden />
          Edit
        </Button>
        <Button
          variant="ghost"
          className="h-11"
          aria-label={`Delete ${medicine.name}`}
          onClick={onDelete}
        >
          <Trash2 aria-hidden />
          Delete
        </Button>
      </div>
    </li>
  );
}
