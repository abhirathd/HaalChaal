import { Button } from "@/components/ui/button";
import { describeApiError } from "@/lib/api/error-message";

interface LoadErrorProps {
  /** What failed, in the reader's words: "Alerts could not load". */
  title: string;
  error: unknown;
  onRetry: () => void;
}

/** A screen or section that failed to load: what happened, what to do, and a retry. */
export function LoadError({ title, error, onRetry }: LoadErrorProps) {
  return (
    <div role="alert" className="max-w-prose space-y-3">
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="text-ink-soft">{describeApiError(error)}</p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  );
}
