import { PanelSkeleton } from "@/components/layout/Panel";

interface SectionSkeletonProps {
  /** Read out by screen readers: "Loading medicines". */
  label: string;
  rows?: number;
}

/** Placeholder lines shown while one section's data loads. */
export function SectionSkeleton({ label, rows = 3 }: SectionSkeletonProps) {
  return <PanelSkeleton label={label} lines={rows} />;
}
