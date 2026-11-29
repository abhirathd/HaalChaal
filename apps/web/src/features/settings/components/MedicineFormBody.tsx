import type { EndpointId, Medicine } from "@haalchaal/contracts";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { describeApiError } from "@/lib/api/error-message";
import { useApiMutation } from "@/lib/api/hooks";
import {
  emptyMedicineForm,
  medicineToBody,
  medicineToForm,
  validateMedicine,
  type MedicineForm,
} from "../logic/medicineForm";
import { MedicineFields } from "./MedicineFields";

interface MedicineFormBodyProps {
  parentId: string;
  /** The medicine being edited; null when adding a new one. */
  medicine: Medicine | null;
  onClose: () => void;
}

/** The medicine form with its save button. Mounted fresh each time the dialog opens. */
export function MedicineFormBody({ parentId, medicine, onClose }: MedicineFormBodyProps) {
  const [form, setForm] = useState<MedicineForm>(() =>
    medicine ? medicineToForm(medicine) : emptyMedicineForm,
  );
  const [showErrors, setShowErrors] = useState(false);
  const options = {
    invalidates: ["medicines.list", "today.get"] satisfies EndpointId[],
    onError: (error: unknown) => toast.error(describeApiError(error)),
  };
  const create = useApiMutation("medicines.create", options);
  const update = useApiMutation("medicines.update", options);
  const isSaving = create.isPending || update.isPending;

  function submit(event: FormEvent) {
    event.preventDefault();
    setShowErrors(true);
    if (Object.keys(validateMedicine(form)).length > 0) return;
    const body = medicineToBody(form);
    const done = () => {
      toast.success(medicine ? "Medicine saved." : `${body.name} added.`);
      onClose();
    };
    if (medicine) update.mutate({ params: { medicineId: medicine.id }, body }, { onSuccess: done });
    else create.mutate({ params: { parentId }, body }, { onSuccess: done });
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <DialogHeader>
        <DialogTitle>{medicine ? `Edit ${medicine.name}` : "Add a medicine"}</DialogTitle>
        <DialogDescription>
          Maya reminds her at each time you add and asks if she took it.
        </DialogDescription>
      </DialogHeader>
      <MedicineFields
        form={form}
        errors={showErrors ? validateMedicine(form) : {}}
        onChange={(patch) => setForm((current) => ({ ...current, ...patch }))}
      />
      <DialogFooter>
        <Button type="button" variant="outline" className="h-11" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" className="h-11" disabled={isSaving}>
          {isSaving ? "Saving" : medicine ? "Save medicine" : "Add medicine"}
        </Button>
      </DialogFooter>
    </form>
  );
}
