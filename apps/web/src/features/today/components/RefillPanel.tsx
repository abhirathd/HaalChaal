import type { Order, OrderList } from "@haalchaal/contracts";
import { toast } from "sonner";
import { PackageBox } from "@/components/ui/package-box";
import { WalletBalance } from "@/components/ui/wallet-balance";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useNow } from "@/hooks/use-now";
import { describeApiError } from "@/lib/api/error-message";
import { useApiMutation } from "@/lib/api/hooks";
import { formatWholeRupees } from "@/lib/format";
import { describeCountdown, describeItem, secondsUntil } from "@/lib/order-logic";
import { playClick } from "@/lib/sound";
import { PanelError, PanelSkeleton, Panel } from "@/components/layout/Panel";

const STAGES = ["Waiting for you", "Packed", "On the way"] as const;
const stageIndex = (status: Order["status"]) =>
  status === "pending" ? 0 : status === "approved" ? 1 : status === "placed" ? 2 : -1;

/** What the refill is, where it has got to, and, while it waits, the countdown and the choice. */
function RefillDetails({ order }: { order: Order }) {
  const isPending = order.status === "pending";
  const nowMs = useNow(isPending && order.bufferUntil !== null);
  const decide = useApiMutation("orders.decide", {
    invalidates: ["orders.list", "today.get"],
    onError: (error) => toast.error(describeApiError(error)),
  });
  const current = stageIndex(order.status);
  const send = (decision: "approve" | "cancel") => {
    if (decision === "approve") playClick();
    decide.mutate({ params: { orderId: order.id }, body: { decision } });
  };

  return (
    <div className="min-w-0 space-y-3">
      <div>
        <p className="font-medium text-ink">{order.items.map(describeItem).join(", ")}</p>
        <p className="text-sm text-ink-soft">{formatWholeRupees(order.amountPaise)}</p>
      </div>
      <ol aria-label="Order progress" className="flex flex-wrap gap-1.5">
        {STAGES.map((stage, index) => (
          <li
            key={stage}
            aria-current={index === current ? "step" : undefined}
            className={
              index === current
                ? "rounded-control bg-haldi-soft px-2 py-0.5 text-xs font-medium text-haldi-ink"
                : "rounded-control px-2 py-0.5 text-xs text-ink-soft ring-1 ring-line"
            }
          >
            {stage}
          </li>
        ))}
      </ol>
      {isPending && order.bufferUntil && (
        <p aria-live="polite" className="text-sm font-medium text-haldi-ink">
          {describeCountdown(secondsUntil(order.bufferUntil, nowMs))}
        </p>
      )}
      {isPending && (
        <div className="flex flex-wrap gap-2">
          <Button
            className="min-h-11 rounded-control"
            disabled={decide.isPending}
            onClick={() => send("approve")}
          >
            Approve order
          </Button>
          <Button
            variant="outline"
            className="min-h-11 rounded-control"
            disabled={decide.isPending}
            onClick={() => send("cancel")}
          >
            Cancel order
          </Button>
        </div>
      )}
    </div>
  );
}

interface RefillPanelProps {
  orders: OrderList | undefined;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}

/** The refill in progress, and this week's spend against the limit. */
export function RefillPanel({ orders, isError, error, onRetry }: RefillPanelProps) {
  const refill = orders?.orders.find((order) => stageIndex(order.status) >= 0);
  const spend = orders?.weeklySpend;

  return (
    <Panel title="Refill" className="h-full">
      {isError ? (
        <PanelError error={error} onRetry={onRetry} />
      ) : !orders || !spend ? (
        <PanelSkeleton label="Loading orders" lines={4} />
      ) : (
        <div className="space-y-5">
          {refill ? (
            <div className="grid items-center gap-4 min-[1360px]:grid-cols-[7rem_minmax(0,1fr)]">
              {/* Open while it waits to be packed; taped shut once it is packed or on the way. */}
              <PackageBox
                open={refill.status === "pending"}
                maxWidth={112}
                hint={false}
                label={false}
                decorative
                slip={{
                  eyebrow: "Packing slip",
                  title: refill.items.map(describeItem).join(", "),
                  stamp: "",
                }}
              />
              <RefillDetails order={refill} />
            </div>
          ) : (
            <p className="text-ink-soft">
              No refills waiting. Orders she asks for appear here first.
            </p>
          )}
          <div className="grid items-center gap-4 border-t border-line pt-5 min-[1360px]:grid-cols-[7rem_minmax(0,1fr)]">
            <WalletBalance
              currency="INR"
              locale="en-IN"
              totalLabel="Spent this week"
              accounts={[
                {
                  id: "spent",
                  name: "Spent this week",
                  balance: spend.spentPaise / 100,
                  logo: null,
                  background: "var(--neel)",
                  amountColor: "var(--primary-foreground)",
                },
              ]}
            />
            <div className="min-w-0 space-y-2">
              <p className="text-sm text-ink">
                {formatWholeRupees(spend.spentPaise)} of {formatWholeRupees(spend.limitPaise)} spent
                this week.
              </p>
              <Progress
                value={Math.min(100, (spend.spentPaise / Math.max(1, spend.limitPaise)) * 100)}
                aria-label="Spent this week against the limit"
                className="h-2 rounded-control"
              />
              <p className="text-sm text-ink-soft">
                {formatWholeRupees(Math.max(0, spend.limitPaise - spend.spentPaise))} left.
              </p>
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
}
