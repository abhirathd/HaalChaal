import type { ResponseOf } from "@haalchaal/contracts";
import type { ReactNode } from "react";
import { Panel, PanelError, PanelSkeleton } from "@/components/layout/Panel";

export type OrdersData = ResponseOf<"orders.list">;

/** The one orders query, as each panel needs it, so each can load and fail on its own. */
export interface OrdersFeed {
  data: OrdersData | undefined;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}

interface OrdersPanelProps {
  title: string;
  feed: OrdersFeed;
  className?: string;
  children: (data: OrdersData) => ReactNode;
}

/** A Panel that shows its own skeleton or error until the orders arrive. */
export function OrdersPanel({ title, feed, className, children }: OrdersPanelProps) {
  return (
    <Panel title={title} className={className}>
      {feed.isError ? (
        <PanelError error={feed.error} onRetry={feed.onRetry} />
      ) : feed.data ? (
        children(feed.data)
      ) : (
        <PanelSkeleton label={`Loading ${title.toLowerCase()}`} lines={4} />
      )}
    </Panel>
  );
}
