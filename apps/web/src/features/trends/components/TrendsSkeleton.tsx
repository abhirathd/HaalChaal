import { Skeleton } from "@/components/ui/skeleton";

/** Loading shape for Trends: the tabs and tracker header, then three metric cards. */
export function TrendsSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading trends" className="space-y-6">
      <Skeleton className="h-10 w-full max-w-md" />
      <Skeleton className="h-64 w-full" />
      <div className="space-y-4 pt-2">
        {Array.from({ length: 3 }, (_unused, index) => (
          <Skeleton key={index} className="h-80 w-full" />
        ))}
      </div>
    </div>
  );
}
