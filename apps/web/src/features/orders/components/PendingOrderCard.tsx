import type { Order } from "@haalchaal/contracts";
import { useEffect } from "react";
import { Hourglass, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatRupees } from "@/lib/format";
import { describeCountdown, describeItem, secondsUntil, sourceName } from "@/lib/order-logic";
import { useNow } from "@/hooks/use-now";
import { ApproveWithoutHoldingDialog } from "./ApproveWithoutHoldingDialog";
import { HoldToApproveButton } from "./HoldToApproveButton";

interface PendingOrderCardProps {
  order: Order;
  isDeciding: boolean;
  onApprove: () => void;
  /** Reject in approve-each mode, cancel in buffer mode. */
  onTurnDown: () => void;
  /** Called once when the buffer runs out, so the screen can look for the placed order. */
  onBufferEnded: () => void;
}

/** The order waiting for a decision: what it holds, what it costs, and how long you have. */
export function PendingOrderCard({
  order,
  isDeciding,
  onApprove,
  onTurnDown,
  onBufferEnded,
}: PendingOrderCardProps) {
  const isBuffered = order.mode === "buffer" && order.bufferUntil !== null;
  const nowMs = useNow(isBuffered);
  const secondsLeft = order.bufferUntil === null ? null : secondsUntil(order.bufferUntil, nowMs);
  const hasBufferEnded = isBuffered && secondsLeft === 0;

  useEffect(() => {
    if (hasBufferEnded) onBufferEnded();
  }, [hasBufferEnded, onBufferEnded]);

  const firstItem = order.items[0];
  const summary =
    order.items.length === 1 && firstItem
      ? describeItem(firstItem)
      : `${order.items.length} items from ${sourceName(order.source)}`;
  const amountText = formatRupees(order.amountPaise);

  return (
    <section
      aria-labelledby="pending-order-heading"
      className="max-w-2xl space-y-5 rounded-xl border-2 border-haldi bg-paper p-5 shadow-sm md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="attention">
          <Hourglass aria-hidden />
          Waiting for you
        </Badge>
        <span className="text-sm text-ink-soft">From {sourceName(order.source)}</span>
      </div>

      <div className="space-y-2">
        <h2 id="pending-order-heading" className="font-display text-2xl font-bold">
          {amountText}
        </h2>
        <ul className="space-y-1">
          {order.items.map((item) => (
            <li key={item.name}>{describeItem(item)}</li>
          ))}
        </ul>
      </div>

      {secondsLeft !== null && (
        <p aria-live="polite" role="timer" className="font-bold text-haldi-ink">
          {describeCountdown(secondsLeft)}
        </p>
      )}

      <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
        <HoldToApproveButton onApprove={onApprove} disabled={isDeciding} />
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="min-h-11"
          disabled={isDeciding}
          onClick={onTurnDown}
        >
          <X aria-hidden />
          {order.mode === "buffer" ? "Cancel order" : "Reject order"}
        </Button>
      </div>

      <ApproveWithoutHoldingDialog
        summary={summary}
        amountText={amountText}
        onApprove={onApprove}
        disabled={isDeciding}
      />
    </section>
  );
}
