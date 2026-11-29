import { Phone } from "lucide-react";
import { PageGrid } from "@/components/layout/PageGrid";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel, PanelError } from "@/components/layout/Panel";
import { EmptyState } from "@/components/states/EmptyState";
import { useParentId } from "@/hooks/use-parent-id";
import { useApiQuery } from "@/lib/api/hooks";
import { CallLogRow } from "./components/CallLogRow";
import { CallsSkeleton } from "./components/CallsSkeleton";
import { CallsWeek } from "./components/CallsWeek";

/** Every call Maya has made or taken: this week on a calendar, then the full log. */
export function CallsPage() {
  const parentId = useParentId();
  const request = { params: { parentId } };
  const calls = useApiQuery("calls.list", request);
  const parent = useApiQuery("parents.get", request);

  if (calls.isPending) return <CallsSkeleton />;
  if (calls.isError) {
    return (
      <>
        <PageHeader title="Calls" />
        <PageGrid>
          <Panel title="All calls" className="md:col-span-12">
            <PanelError error={calls.error} onRetry={() => void calls.refetch()} />
          </Panel>
        </PageGrid>
      </>
    );
  }

  const personaName = parent.data?.persona.name ?? "Maya";

  if (calls.data.length === 0) {
    return (
      <>
        <PageHeader title="Calls" />
        <EmptyState
          icon={Phone}
          title="No calls yet"
          description={`${personaName}'s first call is scheduled. It will appear here.`}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Calls"
        description={`Open a call to read what ${parent.data?.addressAs ?? "she"} and ${personaName} talked about.`}
      />
      <PageGrid>
        <div className="min-w-0 md:col-span-12">
          <CallsWeek calls={calls.data} />
        </div>
        <Panel title="All calls" className="md:col-span-12">
          <ul className="space-y-3">
            {calls.data.map((call) => (
              <CallLogRow key={call.id} call={call} />
            ))}
          </ul>
        </Panel>
      </PageGrid>
    </>
  );
}
