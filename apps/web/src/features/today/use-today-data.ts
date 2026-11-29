import { useApiQuery } from "@/lib/api/hooks";
import { formatTime } from "@/lib/format";
import { buildHerDay } from "./her-day";
import { callsStat, medicinesStat, spendStat } from "./today-stats";

/**
 * Every query Today reads, fetched side by side so one slow panel never holds up the others,
 * plus the values derived from them.
 */
export function useTodayData(parentId: string) {
  const request = { params: { parentId } };
  const today = useApiQuery("today.get", request);
  const parent = useApiQuery("parents.get", request);
  const alerts = useApiQuery("alerts.list", { ...request, query: { status: "open" } });
  const orders = useApiQuery("orders.list", request);
  const trends = useApiQuery("trends.get", { ...request, query: { days: "90" } });
  const stories = useApiQuery("stories.list", request);
  const calls = useApiQuery("calls.list", request);

  const snapshot = today.data;
  const addressAs = parent.data?.addressAs ?? "your parent";
  const aiName = parent.data?.persona.name ?? "Maya";
  const lastCall = calls.data?.find(
    (call) => call.status === "completed" && call.startedAt === snapshot?.call.lastCallAt,
  );
  const nextCallAt = snapshot?.call.nextCallAt ?? null;
  const points = trends.data?.points;

  return {
    today,
    parent,
    alerts,
    orders,
    trends,
    stories,
    calls,
    snapshot,
    addressAs,
    aiName,
    herDay: snapshot && calls.data ? buildHerDay(snapshot, lastCall, aiName) : undefined,
    stats: {
      medicines: snapshot && points ? medicinesStat(snapshot, points) : null,
      calls: points ? callsStat(points) : null,
      spend: orders.data ? spendStat(orders.data) : null,
    },
    saidOn: lastCall ? `the ${formatTime(lastCall.startedAt)} call` : null,
    whenDelivered: nextCallAt ? `at the ${formatTime(nextCallAt)} call` : "on the next call",
  };
}
