import { Skeleton } from "@/components/ui/skeleton";

/** Loading shape for the alerts screen: a heading, one large card and a smaller one. */
export function AlertsSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading alerts" className="space-y-6">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-5 w-full max-w-md" />
      <Skeleton className="h-64 w-full max-w-2xl rounded-xl" />
      <Skeleton className="h-28 w-full max-w-2xl rounded-xl" />
    </div>
  );
}
