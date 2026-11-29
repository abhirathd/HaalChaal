import type { HttpMethod } from "./define";
import type { EndpointId } from "./types";

export { buildPath } from "./define";

/**
 * Method and path of every endpoint, without the Zod schemas. The web app's request client
 * imports this instead of the registry, so Zod and the schemas stay out of its first load.
 * routes.test.ts fails if this table drifts from endpoints.ts.
 */
export const routes = {
  "auth.signUp": { method: "POST", path: "/auth/sign-up" },
  "auth.signIn": { method: "POST", path: "/auth/sign-in" },
  "auth.me": { method: "GET", path: "/auth/me" },
  "billing.get": { method: "GET", path: "/billing" },
  "parents.list": { method: "GET", path: "/parents" },
  "parents.get": { method: "GET", path: "/parents/:parentId" },
  "parents.create": { method: "POST", path: "/parents" },
  "parents.update": { method: "PATCH", path: "/parents/:parentId" },
  "today.get": { method: "GET", path: "/parents/:parentId/today" },
  "trends.get": { method: "GET", path: "/parents/:parentId/trends" },
  "alerts.list": { method: "GET", path: "/parents/:parentId/alerts" },
  "alerts.resolve": { method: "PATCH", path: "/alerts/:alertId" },
  "orders.list": { method: "GET", path: "/parents/:parentId/orders" },
  "orders.decide": { method: "POST", path: "/orders/:orderId/decision" },
  "orderSettings.get": { method: "GET", path: "/parents/:parentId/order-settings" },
  "orderSettings.update": { method: "PUT", path: "/parents/:parentId/order-settings" },
  "calls.list": { method: "GET", path: "/parents/:parentId/calls" },
  "calls.get": { method: "GET", path: "/calls/:callId" },
  "calls.start": { method: "POST", path: "/parents/:parentId/calls/start" },
  "messages.create": { method: "POST", path: "/parents/:parentId/messages" },
  "stories.list": { method: "GET", path: "/parents/:parentId/stories" },
  "medicines.list": { method: "GET", path: "/parents/:parentId/medicines" },
  "medicines.create": { method: "POST", path: "/parents/:parentId/medicines" },
  "medicines.update": { method: "PATCH", path: "/medicines/:medicineId" },
  "medicines.delete": { method: "DELETE", path: "/medicines/:medicineId" },
  "topics.list": { method: "GET", path: "/parents/:parentId/topics" },
  "topics.create": { method: "POST", path: "/parents/:parentId/topics" },
  "topics.delete": { method: "DELETE", path: "/topics/:topicId" },
  "facts.list": { method: "GET", path: "/parents/:parentId/facts" },
  "facts.update": { method: "PATCH", path: "/facts/:factId" },
  "facts.delete": { method: "DELETE", path: "/facts/:factId" },
  "agent.context": { method: "GET", path: "/agent/context/:parentId" },
} as const satisfies Record<EndpointId, { method: HttpMethod; path: `/${string}` }>;
