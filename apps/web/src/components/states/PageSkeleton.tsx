import { Skeleton } from "@/components/ui/skeleton";

interface PageSkeletonProps {
  /** Read out by screen readers: "Loading alerts". */
  label: string;
  /** How many content blocks to sketch below the heading. */
  blocks?: number;
}

/** A generic loading shape. Screens with a distinctive layout should sketch their own. */
export function PageSkeleton({ label, blocks = 3 }: PageSkeletonProps) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="space-y-6">
      <Skeleton className="h-9 w-64 max-w-full" />
      <Skeleton className="h-5 w-full max-w-md" />
      <div className="space-y-4 pt-4">
        {Array.from({ length: blocks }, (_unused, index) => (
          <Skeleton key={index} className="h-24 w-full" />
        ))}
      </div>
    </div>
  );
}
