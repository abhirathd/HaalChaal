import { Skeleton } from "@/components/ui/skeleton";

interface SectionSkeletonProps {
  /** Read out by screen readers: "Loading medicines". */
  label: string;
  rows?: number;
}

/** Placeholder rows shown while one section's data loads. */
export function SectionSkeleton({ label, rows = 3 }: SectionSkeletonProps) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="space-y-3">
      {Array.from({ length: rows }, (_unused, index) => (
        <Skeleton key={index} className="h-16 w-full" />
      ))}
    </div>
  );
}
