import { Button } from "@/components/ui/button";
import { MedicineRow } from "../components/MedicineRow";
import { StepHeading } from "../components/StepHeading";
import type { StepProps } from "./step-props";

/** Step 4: the medicines Maya reminds about. Can be skipped and filled in later. */
export function MedicinesStep({ state, dispatch, errors }: StepProps) {
  return (
    <section>
      <StepHeading title="Medicines">
        Add what they take each day. You can add medicines later in Settings.
      </StepHeading>
      {state.medicines.length === 0 ? (
        <p className="mb-4 rounded-[14px] border border-dashed border-line p-4 text-ink-soft">
          No medicines added. Choose Continue to skip this step.
        </p>
      ) : (
        <ul className="mb-4 space-y-4">
          {state.medicines.map((medicine, index) => (
            <MedicineRow
              key={medicine.id}
              medicine={medicine}
              position={index + 1}
              errors={errors}
              onChange={(changes) => dispatch({ type: "updateMedicine", id: medicine.id, changes })}
              onRemove={() => dispatch({ type: "removeMedicine", id: medicine.id })}
            />
          ))}
        </ul>
      )}
      <Button
        type="button"
        variant="outline"
        className="h-11"
        onClick={() => dispatch({ type: "addMedicine", id: crypto.randomUUID() })}
      >
        {state.medicines.length === 0 ? "Add a medicine" : "Add another medicine"}
      </Button>
    </section>
  );
}
