import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder shaped like the Today page: date, headline, status line, board and mood note. */
export function TodaySkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading today">
      <div className="space-y-4">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-10 w-full max-w-lg" />
        <Skeleton className="h-10 w-3/4 max-w-sm" />
        <Skeleton className="h-5 w-72 max-w-full" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
      <Skeleton className="h-40 w-full max-w-xl rounded-xl" />
    </div>
  );
}
