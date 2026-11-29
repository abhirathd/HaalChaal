import { Skeleton } from "@/components/ui/skeleton";

/** Loading shape for the orders screen: spend bar, the pending order, then the history rows. */
export function OrdersSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading orders" className="space-y-6">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-5 w-full max-w-md" />
      <Skeleton className="h-28 w-full max-w-2xl rounded-xl" />
      <Skeleton className="h-64 w-full max-w-2xl rounded-xl" />
      <Skeleton className="h-12 w-full max-w-2xl" />
      <Skeleton className="h-12 w-full max-w-2xl" />
    </div>
  );
}
