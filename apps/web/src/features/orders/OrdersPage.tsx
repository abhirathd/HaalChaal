import { useCallback } from "react";
import { toast } from "sonner";
import { PageGrid } from "@/components/layout/PageGrid";
import { PageHeader } from "@/components/layout/PageHeader";
import { useParentId } from "@/hooks/use-parent-id";
import { describeApiError } from "@/lib/api/error-message";
import { useApiMutation, useApiQuery } from "@/lib/api/hooks";
import { sortOrders } from "@/lib/order-logic";
import { OrderHistoryList } from "./components/OrderHistoryList";
import { OrderModeLine } from "./components/OrderModeLine";
import { OrdersOnTheirWay } from "./components/OrdersOnTheirWay";
import { OrdersPanel, type OrdersFeed } from "./components/OrdersPanel";
import { PendingOrderCard } from "./components/PendingOrderCard";
import { SpendMeter } from "./components/SpendMeter";

const decisionMessages = {
  approve: "Order approved",
  reject: "Order rejected",
  cancel: "Order cancelled",
} as const;

/**
 * Orders on a 12-column grid: the pending order (the focal panel) beside this week's spend, then
 * orders on their way and history. Each panel loads and fails on its own.
 */
export function OrdersPage() {
  const parentId = useParentId();
  const request = { params: { parentId } };
  const orders = useApiQuery("orders.list", request);
  const settings = useApiQuery("orderSettings.get", request);
  const parent = useApiQuery("parents.get", request);
  const { refetch } = orders;

  const decide = useApiMutation("orders.decide", {
    invalidates: ["orders.list", "today.get"],
    onError: (error) => {
      toast.error(describeApiError(error));
      void refetch();
    },
  });

  const refreshOrders = useCallback(() => void refetch(), [refetch]);

  const feed: OrdersFeed = {
    data: orders.data,
    isError: orders.isError,
    error: orders.error,
    onRetry: refreshOrders,
  };
  const { pending, onTheirWay, history } = sortOrders(orders.data?.orders ?? []);
  const addressAs = parent.data?.addressAs ?? "her";
  const aiName = parent.data?.persona.name ?? "Your helper";

  const decideOrder = (orderId: string, decision: keyof typeof decisionMessages) =>
    decide.mutate(
      { params: { orderId }, body: { decision } },
      { onSuccess: () => toast.success(decisionMessages[decision]) },
    );

  return (
    <>
      <PageHeader
        title="Orders"
        description={settings.data ? <OrderModeLine settings={settings.data} /> : undefined}
      />
      <PageGrid>
        <OrdersPanel title="Waiting for you" feed={feed} className="md:col-span-8">
          {() =>
            pending ? (
              <PendingOrderCard
                key={pending.id}
                order={pending}
                isDeciding={decide.isPending}
                onApprove={() => decideOrder(pending.id, "approve")}
                onTurnDown={() =>
                  decideOrder(pending.id, pending.mode === "buffer" ? "cancel" : "reject")
                }
                onBufferEnded={refreshOrders}
              />
            ) : (
              <p className="text-ink-soft">
                No order is waiting. When {addressAs} asks for a refill, {aiName} puts the order
                here first.
              </p>
            )
          }
        </OrdersPanel>
        <OrdersPanel title="This week" feed={feed} className="md:col-span-4">
          {({ weeklySpend }) => (
            <SpendMeter spentPaise={weeklySpend.spentPaise} limitPaise={weeklySpend.limitPaise} />
          )}
        </OrdersPanel>
        <OrdersPanel title="On their way" feed={feed} className="md:col-span-5">
          {() => <OrdersOnTheirWay orders={onTheirWay} />}
        </OrdersPanel>
        <OrdersPanel title="History" feed={feed} className="md:col-span-7">
          {() => <OrderHistoryList orders={history} />}
        </OrdersPanel>
      </PageGrid>
    </>
  );
}
