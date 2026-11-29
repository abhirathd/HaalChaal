import type { Order } from "@haalchaal/contracts";
import { formatRupees } from "@/lib/format";
import { describeItem, formatShortDate, statusWord } from "@/lib/order-logic";

interface OrderHistoryListProps {
  orders: readonly Order[];
}

/** Finished orders: date, items, amount and what happened to each. */
export function OrderHistoryList({ orders }: OrderHistoryListProps) {
  if (orders.length === 0) return null;
  return (
    <section aria-labelledby="order-history-heading" className="max-w-2xl space-y-3">
      <h2 id="order-history-heading" className="text-xl font-bold">
        History
      </h2>
      <ul className="divide-y divide-line rounded-xl border border-line">
        {orders.map((order) => (
          <li key={order.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-3">
            <time dateTime={order.createdAt} className="w-14 shrink-0 text-sm text-ink-soft">
              {formatShortDate(order.createdAt)}
            </time>
            <span className="min-w-0 flex-1">{order.items.map(describeItem).join(", ")}</span>
            <span className="text-ink-soft">{formatRupees(order.amountPaise)}</span>
            <span className="w-24 text-right text-sm font-bold">{statusWord(order.status)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
