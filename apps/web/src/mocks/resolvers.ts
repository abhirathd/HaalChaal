import type { EndpointId, ParsedRequestOf, ResponseOf } from "@haalchaal/contracts";
import { createSunitaFixtures } from "@haalchaal/contracts/fixtures";
import { MockError } from "./mock-error";

type Resolver<Id extends EndpointId> = (request: ParsedRequestOf<Id>) => ResponseOf<Id>;

/**
 * A mock for EVERY endpoint in the contract. TypeScript fails the build if one is missing,
 * so the web lane can never call an endpoint that has no mock and no server.
 */
export type MockResolvers = { [Id in EndpointId]: Resolver<Id> };

export function createMockResolvers(now = new Date()): MockResolvers {
  const data = createSunitaFixtures(now);
  // Mutable copies so approve/resolve actions change what the next read returns.
  let alerts = [...data.alerts];
  let orders = [...data.orders.orders];

  const requireParent = (parentId: string) => {
    if (parentId !== data.parent.id) throw new MockError("NOT_FOUND", `Parent ${parentId}`);
  };

  return {
    "parents.list": () => [data.parentSummary],
    "parents.get": ({ params }) => {
      requireParent(params.parentId);
      return data.parent;
    },
    "today.get": ({ params }) => {
      requireParent(params.parentId);
      const openAlertCount = alerts.filter((alert) => alert.status === "open").length;
      return { ...data.todaySnapshot, openAlertCount };
    },
    "trends.get": ({ params, query }) => {
      requireParent(params.parentId);
      return data.trends(Number(query.days) as 7 | 30 | 90);
    },
    "alerts.list": ({ params, query }) => {
      requireParent(params.parentId);
      return query.status === "all" ? alerts : alerts.filter((a) => a.status === query.status);
    },
    "alerts.resolve": ({ params }) => {
      const alert = alerts.find((a) => a.id === params.alertId);
      if (!alert) throw new MockError("NOT_FOUND", `Alert ${params.alertId}`);
      const resolved = { ...alert, status: "resolved" as const, resolvedAt: now.toISOString() };
      alerts = alerts.map((a) => (a.id === alert.id ? resolved : a));
      return resolved;
    },
    "orders.list": ({ params }) => {
      requireParent(params.parentId);
      return { ...data.orders, orders };
    },
    "orders.decide": ({ params, body }) => {
      const order = orders.find((o) => o.id === params.orderId);
      if (!order) throw new MockError("NOT_FOUND", `Order ${params.orderId}`);
      const status = { approve: "placed", reject: "rejected", cancel: "cancelled" } as const;
      const decided = { ...order, status: status[body.decision], bufferUntil: null };
      orders = orders.map((o) => (o.id === order.id ? decided : o));
      return decided;
    },
    "calls.list": ({ params }) => {
      requireParent(params.parentId);
      return data.calls;
    },
    "calls.start": ({ params }) => {
      requireParent(params.parentId);
      return { callId: `cal_mock_${now.getTime()}`, status: "queued" };
    },
    "stories.list": ({ params }) => {
      requireParent(params.parentId);
      return data.stories;
    },
    "agent.context": ({ params, query }) => {
      requireParent(params.parentId);
      return { ...data.agentContext, callType: query.callType };
    },
  };
}
