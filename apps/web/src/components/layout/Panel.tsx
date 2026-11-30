import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { describeApiError } from "@/lib/api/error-message";
import { cn } from "@/lib/utils";

interface PanelProps {
  title: string;
  /** Small link or button at the right of the title, e.g. "See all". */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * A large panel, as on Today: 20px radius, 20/24px padding, title in Martel. Its heading gets
 * the id "panel-<title>" so other parts of the page can link to it.
 */
export function Panel({ title, action, children, className }: PanelProps) {
  const headingId = `panel-${title.toLowerCase().replace(/\W+/g, "-")}`;
  return (
    <section
      aria-labelledby={headingId}
      className={cn("min-w-0 rounded-panel border border-line bg-paper p-5 md:p-6", className)}
    >
      <div className="mb-4 flex min-h-8 items-center justify-between gap-3">
        <h2 id={headingId} className="text-xl font-bold">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Loading lines shaped roughly like a panel's content, so one slow query never blanks the page. */
export function PanelSkeleton({ lines = 3, label }: { lines?: number; label: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="space-y-3">
      {Array.from({ length: lines }, (_unused, index) => (
        <Skeleton
          key={index}
          className={cn("h-5 rounded-control", index === 0 ? "w-2/3" : "w-full")}
        />
      ))}
    </div>
  );
}

/** A panel that failed to load says so in one line, with a retry, and leaves the page alone. */
export function PanelError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div role="alert" className="space-y-3">
      <p className="text-ink-soft">{describeApiError(error)}</p>
      <Button variant="outline" size="sm" className="min-h-11 rounded-control" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
