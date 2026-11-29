import type { Medicine } from "@haalchaal/contracts";
import { Pill, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/states/EmptyState";
import { LoadError } from "@/components/states/LoadError";
import { Button } from "@/components/ui/button";
import { describeApiError } from "@/lib/api/error-message";
import { useApiMutation, useApiQuery } from "@/lib/api/hooks";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { MedicineFormDialog } from "../components/MedicineFormDialog";
import { MedicineRow } from "../components/MedicineRow";
import { SectionSkeleton } from "../components/SectionSkeleton";
import { SettingsSection } from "../components/SettingsSection";

type Dialog = { kind: "form"; medicine: Medicine | null } | { kind: "delete"; medicine: Medicine };

/** The medicines Maya reminds her about: dose, times, stock and chemist. */
export function MedicinesSection({ parentId }: { parentId: string }) {
  const query = useApiQuery("medicines.list", { params: { parentId } });
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const remove = useApiMutation("medicines.delete", {
    invalidates: ["medicines.list", "today.get"],
    onError: (error) => toast.error(describeApiError(error)),
  });

  function confirmDelete(medicine: Medicine) {
    remove.mutate(
      { params: { medicineId: medicine.id } },
      {
        onSuccess: () => {
          toast.success(`${medicine.name} deleted.`);
          setDialog(null);
        },
      },
    );
  }

  return (
    <SettingsSection
      id="medicines"
      title="Medicines"
      description="Maya reminds her at each time and asks whether she took it. A missed critical medicine raises an urgent alert."
    >
      {query.isPending && <SectionSkeleton label="Loading medicines" />}
      {query.isError && (
        <LoadError
          title="Medicines could not load"
          error={query.error}
          onRetry={() => void query.refetch()}
        />
      )}
      {query.data &&
        (query.data.length === 0 ? (
          <EmptyState
            icon={Pill}
            title="No medicines yet"
            description="Add each medicine with its dose and times, and Maya will start asking."
          />
        ) : (
          <ul className="max-w-3xl divide-y divide-line rounded-lg border border-line bg-paper">
            {query.data.map((medicine) => (
              <MedicineRow
                key={medicine.id}
                medicine={medicine}
                onEdit={() => setDialog({ kind: "form", medicine })}
                onDelete={() => setDialog({ kind: "delete", medicine })}
              />
            ))}
          </ul>
        ))}
      {query.data && (
        <Button
          variant="outline"
          className="h-11"
          onClick={() => setDialog({ kind: "form", medicine: null })}
        >
          <Plus aria-hidden />
          Add medicine
        </Button>
      )}
      <MedicineFormDialog
        parentId={parentId}
        open={dialog?.kind === "form"}
        medicine={dialog?.kind === "form" ? dialog.medicine : null}
        onClose={() => setDialog(null)}
      />
      <ConfirmDialog
        open={dialog?.kind === "delete"}
        onOpenChange={(open) => !open && setDialog(null)}
        title={dialog?.kind === "delete" ? `Delete ${dialog.medicine.name}?` : "Delete medicine?"}
        description="Maya will stop reminding her about it. This cannot be undone."
        confirmLabel="Delete"
        isPending={remove.isPending}
        onConfirm={() => dialog?.kind === "delete" && confirmDelete(dialog.medicine)}
      />
    </SettingsSection>
  );
}
