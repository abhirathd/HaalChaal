import { ShoppingBasket } from "lucide-react";
import { useCallback } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/states/EmptyState";
import { LoadError } from "@/components/states/LoadError";
import { useParentId } from "@/hooks/use-parent-id";
import { useApiMutation, useApiQuery } from "@/lib/api/hooks";
import { describeApiError } from "@/lib/api/error-message";
import { OrderHistoryList } from "./components/OrderHistoryList";
import { OrderModeLine } from "./components/OrderModeLine";
import { OrdersOnTheirWay } from "./components/OrdersOnTheirWay";
import { OrdersSkeleton } from "./components/OrdersSkeleton";
import { PendingOrderCard } from "./components/PendingOrderCard";
import { SpendMeter } from "./components/SpendMeter";
import { sortOrders } from "@/lib/order-logic";

const decisionMessages = {
  approve: "Order approved",
  reject: "Order rejected",
  cancel: "Order cancelled",
} as const;

/** The pending order first, then spend, orders in transit and history. */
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

  if (orders.isPending) return <OrdersSkeleton />;
  if (orders.isError) {
    return (
      <LoadError
        title="Orders could not load"
        error={orders.error}
        onRetry={() => void orders.refetch()}
      />
    );
  }

  const { pending, onTheirWay, history } = sortOrders(orders.data.orders);
  const addressAs = parent.data?.addressAs ?? "her";
  const aiName = parent.data?.persona.name ?? "Your helper";

  const decideOrder = (orderId: string, decision: keyof typeof decisionMessages) =>
    decide.mutate(
      { params: { orderId }, body: { decision } },
      { onSuccess: () => toast.success(decisionMessages[decision]) },
    );

  return (
    <div className="space-y-10">
      <PageHeader
        title="Orders"
        description={settings.data ? <OrderModeLine settings={settings.data} /> : undefined}
      />

      {orders.data.orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBasket}
          title="No orders yet"
          description={`When ${addressAs} asks for a refill, ${aiName} puts the order here first.`}
        />
      ) : (
        <>
          {pending && (
            <PendingOrderCard
              order={pending}
              isDeciding={decide.isPending}
              onApprove={() => decideOrder(pending.id, "approve")}
              onTurnDown={() =>
                decideOrder(pending.id, pending.mode === "buffer" ? "cancel" : "reject")
              }
              onBufferEnded={refreshOrders}
            />
          )}
          <SpendMeter
            spentPaise={orders.data.weeklySpend.spentPaise}
            limitPaise={orders.data.weeklySpend.limitPaise}
          />
          <OrdersOnTheirWay orders={onTheirWay} />
          <OrderHistoryList orders={history} />
        </>
      )}
    </div>
  );
}
