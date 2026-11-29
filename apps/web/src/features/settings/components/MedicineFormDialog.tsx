import type { Medicine } from "@haalchaal/contracts";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { MedicineFormBody } from "./MedicineFormBody";

interface MedicineFormDialogProps {
  parentId: string;
  open: boolean;
  /** The medicine being edited; null when adding a new one. */
  medicine: Medicine | null;
  onClose: () => void;
}

/** Add or edit one medicine in a dialog. The form starts fresh each time it opens. */
export function MedicineFormDialog({ parentId, open, medicine, onClose }: MedicineFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <MedicineFormBody parentId={parentId} medicine={medicine} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}
