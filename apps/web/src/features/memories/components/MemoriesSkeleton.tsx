import { Skeleton } from "@/components/ui/skeleton";

/** Loading shape of the archive: a heading, the search row and a grid of tiles. */
export function MemoriesSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading memories" className="space-y-6">
      <Skeleton className="h-9 w-56" />
      <div className="flex flex-wrap gap-3">
        <Skeleton className="h-11 w-full max-w-sm" />
        <Skeleton className="h-11 w-48" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_unused, index) => (
          <Skeleton key={index} className="h-40 w-full" />
        ))}
      </div>
    </div>
  );
}
