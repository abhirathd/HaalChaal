import { Skeleton } from "@/components/ui/skeleton";

/** Loading shape of the calls screen: the week planner, then rows of the call log. */
export function CallsSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading calls" className="space-y-6">
      <Skeleton className="h-9 w-40" />
      <Skeleton className="h-96 w-full" />
      <div className="space-y-3">
        {Array.from({ length: 4 }, (_unused, index) => (
          <Skeleton key={index} className="h-20 w-full" />
        ))}
      </div>
    </div>
  );
}
