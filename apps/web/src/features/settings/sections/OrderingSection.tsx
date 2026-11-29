import { LoadError } from "@/components/states/LoadError";
import { useApiQuery } from "@/lib/api/hooks";
import { OrderingRulesForm } from "../components/OrderingRulesForm";
import { SectionSkeleton } from "../components/SectionSkeleton";
import { SettingsSection } from "../components/SettingsSection";

/** How medicine and grocery orders are approved, and the limits Maya must stay within. */
export function OrderingSection({ parentId }: { parentId: string }) {
  const query = useApiQuery("orderSettings.get", { params: { parentId } });

  return (
    <SettingsSection
      id="ordering"
      title="Ordering rules"
      description="When stock runs low, Maya can order a refill. You decide how much say you want."
    >
      {query.isPending && <SectionSkeleton label="Loading ordering rules" rows={2} />}
      {query.isError && (
        <LoadError
          title="Ordering rules could not load"
          error={query.error}
          onRetry={() => void query.refetch()}
        />
      )}
      {query.data && <OrderingRulesForm parentId={parentId} settings={query.data} />}
    </SettingsSection>
  );
}
