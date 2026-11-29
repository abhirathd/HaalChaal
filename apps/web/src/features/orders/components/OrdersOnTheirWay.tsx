import type { Order } from "@haalchaal/contracts";
import { Check, Package, Truck } from "lucide-react";
import { cn } from "cn";
import { formatRupees } from "@/lib/format";
import { describeItem, shipmentStageOf, shipmentStages, sourceName } from "@/lib/order-logic";

interface OrdersOnTheirWayProps {
  orders: readonly Order[];
}

/** Approved and placed orders, each with a three-step tracker: packed, on the way, delivered. */
export function OrdersOnTheirWay({ orders }: OrdersOnTheirWayProps) {
  if (orders.length === 0) return null;
  return (
    <section aria-labelledby="on-their-way-heading" className="max-w-2xl space-y-3">
      <h2 id="on-their-way-heading" className="text-xl font-bold">
        On their way
      </h2>
      <ul className="space-y-3">
        {orders.map((order) => {
          const currentIndex = shipmentStages.findIndex(
            (step) => step.stage === shipmentStageOf(order.status),
          );
          return (
            <li key={order.id} className="space-y-3 rounded-xl border border-line bg-paper p-4">
              <div className="flex items-start gap-3">
                <Package aria-hidden className="mt-1 size-5 shrink-0 text-neel" />
                <div className="min-w-0 flex-1">
                  <p>{order.items.map(describeItem).join(", ")}</p>
                  <p className="text-sm text-ink-soft">
                    {sourceName(order.source)}, {formatRupees(order.amountPaise)}
                  </p>
                </div>
              </div>
              <ol className="grid grid-cols-3 gap-2 text-sm">
                {shipmentStages.map((step, index) => {
                  const isReached = index <= currentIndex;
                  const Icon = index === 1 ? Truck : Check;
                  return (
                    <li
                      key={step.stage}
                      aria-current={index === currentIndex ? "step" : undefined}
                      className={cn(
                        "flex items-center gap-1.5 border-t-4 pt-2",
                        isReached ? "border-neel text-ink" : "border-line text-ink-soft",
                      )}
                    >
                      <Icon aria-hidden className="size-4 shrink-0" />
                      {step.label}
                      <span className="sr-only">{isReached ? ", done" : ", not yet"}</span>
                    </li>
                  );
                })}
              </ol>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
