import { PageGrid } from "@/components/layout/PageGrid";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel, PanelSkeleton } from "@/components/layout/Panel";

/** Loading shape of the calls screen: the week planner, then rows of the call log. */
export function CallsSkeleton() {
  return (
    <>
      <PageHeader title="Calls" />
      <PageGrid>
        <Panel title="This week" className="md:col-span-12">
          <PanelSkeleton lines={5} label="Loading this week" />
        </Panel>
        <Panel title="All calls" className="md:col-span-12">
          <PanelSkeleton lines={4} label="Loading calls" />
        </Panel>
      </PageGrid>
    </>
  );
}
