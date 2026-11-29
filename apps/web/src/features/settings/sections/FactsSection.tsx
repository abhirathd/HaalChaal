import type { ParentFact } from "@haalchaal/contracts";
import { BookOpen } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/states/EmptyState";
import { LoadError } from "@/components/states/LoadError";
import { describeApiError } from "@/lib/api/error-message";
import { useApiMutation, useApiQuery } from "@/lib/api/hooks";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { FactRow } from "../components/FactRow";
import { SectionSkeleton } from "../components/SectionSkeleton";
import { SettingsSection } from "../components/SettingsSection";
import { groupFacts } from "../logic/facts";

/** Things Maya has learned on calls. Confirm what is right, correct what is not. */
export function FactsSection({ parentId }: { parentId: string }) {
  const query = useApiQuery("facts.list", { params: { parentId } });
  const [factToDelete, setFactToDelete] = useState<ParentFact | null>(null);
  const onError = (error: unknown) => toast.error(describeApiError(error));
  const update = useApiMutation("facts.update", { invalidates: ["facts.list"], onError });
  const remove = useApiMutation("facts.delete", { invalidates: ["facts.list"], onError });

  const saveFact = (
    fact: ParentFact,
    body: { value?: string; confirmed?: boolean },
    message: string,
    onSaved?: () => void,
  ) =>
    update.mutate(
      { params: { factId: fact.id }, body },
      {
        onSuccess: () => {
          toast.success(message);
          onSaved?.();
        },
      },
    );

  function deleteFact(fact: ParentFact) {
    remove.mutate(
      { params: { factId: fact.id } },
      {
        onSuccess: () => {
          toast.success("Fact deleted.");
          setFactToDelete(null);
        },
      },
    );
  }

  return (
    <SettingsSection
      id="facts"
      title="What Maya learned"
      description="Things she picked up in conversation. Maya only relies on a fact fully once you confirm it."
    >
      {query.isPending && <SectionSkeleton label="Loading what Maya learned" />}
      {query.isError && (
        <LoadError
          title="What Maya learned could not load"
          error={query.error}
          onRetry={() => void query.refetch()}
        />
      )}
      {query.data &&
        (query.data.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="Nothing learned yet"
            description="After Maya's first calls, the things she learns appear here for you to check."
          />
        ) : (
          <div className="max-w-3xl space-y-6">
            {groupFacts(query.data).map((group) => (
              <div key={group.category} className="space-y-2">
                <h3 className="text-lg font-bold">{group.label}</h3>
                <ul className="divide-y divide-line rounded-lg border border-line bg-paper">
                  {group.facts.map((fact) => (
                    <FactRow
                      key={fact.id}
                      fact={fact}
                      isSaving={update.isPending}
                      onConfirm={() => saveFact(fact, { confirmed: true }, "Fact confirmed.")}
                      onEdit={(value, onSaved) =>
                        saveFact(fact, { value, confirmed: true }, "Fact saved.", onSaved)
                      }
                      onDelete={() => setFactToDelete(fact)}
                    />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}
      <ConfirmDialog
        open={factToDelete !== null}
        onOpenChange={(open) => !open && setFactToDelete(null)}
        title="Delete this fact?"
        description="Maya will forget it. If she hears it again, it will come back for you to check."
        confirmLabel="Delete"
        isPending={remove.isPending}
        onConfirm={() => factToDelete && deleteFact(factToDelete)}
      />
    </SettingsSection>
  );
}
