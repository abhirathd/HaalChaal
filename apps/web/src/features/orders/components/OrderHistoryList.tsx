import type { Order } from "@haalchaal/contracts";
import { formatRupees } from "@/lib/format";
import { describeItem, formatShortDate, statusWord } from "@/lib/order-logic";

interface OrderHistoryListProps {
  orders: readonly Order[];
}

/** Finished orders: date, items, amount and what happened to each. */
export function OrderHistoryList({ orders }: OrderHistoryListProps) {
  if (orders.length === 0) {
    return <p className="text-ink-soft">Orders you approve, turn down or receive are kept here.</p>;
  }
  return (
    <ul className="divide-y divide-line">
      {orders.map((order) => (
        <li
          key={order.id}
          className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0"
        >
          <time dateTime={order.createdAt} className="w-14 shrink-0 text-sm text-ink-soft">
            {formatShortDate(order.createdAt)}
          </time>
          <span className="min-w-0 flex-1">{order.items.map(describeItem).join(", ")}</span>
          <span className="text-ink-soft">{formatRupees(order.amountPaise)}</span>
          <span className="w-24 text-right text-sm font-bold">{statusWord(order.status)}</span>
        </li>
      ))}
    </ul>
  );
}
