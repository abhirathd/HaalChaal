import { PageGrid } from "@/components/layout/PageGrid";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel, PanelSkeleton } from "@/components/layout/Panel";
import { Skeleton } from "@/components/ui/skeleton";

/** Loading shape of the archive: the filter panel, then a grid of tiles. */
export function MemoriesSkeleton() {
  return (
    <>
      <PageHeader title="Memories" />
      <PageGrid>
        <Panel title="Find a story" className="md:col-span-12">
          <PanelSkeleton lines={2} label="Loading memories" />
        </Panel>
        <div aria-hidden className="grid gap-6 sm:grid-cols-2 md:col-span-12 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_unused, index) => (
            <Skeleton key={index} className="h-40 w-full rounded-[14px]" />
          ))}
        </div>
      </PageGrid>
    </>
  );
}
