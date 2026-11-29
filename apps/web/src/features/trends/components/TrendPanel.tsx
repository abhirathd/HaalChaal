import type { TrendPoint } from "@haalchaal/contracts";
import type { ReactNode } from "react";
import { Panel, PanelError, PanelSkeleton } from "@/components/layout/Panel";

/** What every trends panel needs from the one trends query, so each can load and fail alone. */
export interface TrendsFeed {
  points: TrendPoint[] | undefined;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}

interface TrendPanelProps {
  title: string;
  feed: TrendsFeed;
  action?: ReactNode;
  className?: string;
  children: (points: TrendPoint[]) => ReactNode;
}

/** A Panel that shows its own skeleton or error until the trend points arrive. */
export function TrendPanel({ title, feed, action, className, children }: TrendPanelProps) {
  return (
    <Panel title={title} action={action} className={className}>
      {feed.isError ? (
        <PanelError error={feed.error} onRetry={feed.onRetry} />
      ) : feed.points ? (
        children(feed.points)
      ) : (
        <PanelSkeleton label={`Loading ${title.toLowerCase()}`} lines={4} />
      )}
    </Panel>
  );
}
