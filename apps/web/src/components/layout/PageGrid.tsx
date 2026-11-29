import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The page grid every dashboard screen uses (see Today): 12 columns from md up, 1200px wide,
 * 24px gutters, 40px between rows on desktop and 32px on phones. Children set md:col-span-*.
 */
export function PageGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-12 md:gap-y-10",
        className,
      )}
    >
      {children}
    </div>
  );
}
