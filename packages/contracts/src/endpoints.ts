import { z } from "zod";
import { defineEndpoint } from "./define";
import { AgentContext, AgentContextQuery } from "./schemas/agent";
import { Alert, AlertListQuery, AlertParams, ResolveAlertBody } from "./schemas/alerts";
import { CallSummary, StartCallResult, Story } from "./schemas/calls";
import { ParentParams } from "./schemas/common";
import { Order, OrderDecisionBody, OrderList, OrderParams } from "./schemas/orders";
import { Parent, ParentSummary } from "./schemas/parent";
import { TodaySnapshot } from "./schemas/today";
import { Trends, TrendsQuery } from "./schemas/trends";

/**
 * The endpoint registry. Ids are "<resource>.<action>".
 *
 * To add an endpoint, follow docs/api/CONTRACTS.md (or run /new-endpoint in Claude Code).
 * Keep the groups and the order below stable so diffs stay readable.
 */
export const endpoints = {
  // ---- Parents ----
  "parents.list": defineEndpoint({
    method: "GET",
    path: "/parents",
    summary: "Parents the signed-in admin looks after",
    owner: "api",
    requestedBy: "web",
    response: z.array(ParentSummary),
  }),
  "parents.get": defineEndpoint({
    method: "GET",
    path: "/parents/:parentId",
    summary: "Full profile of one parent",
    owner: "api",
    requestedBy: "web",
    params: ParentParams,
    response: Parent,
  }),

  // ---- Dashboard ----
  "today.get": defineEndpoint({
    method: "GET",
    path: "/parents/:parentId/today",
    summary: "Today screen: call status, medicines, meals, mood, family message",
    owner: "api",
    requestedBy: "web",
    params: ParentParams,
    response: TodaySnapshot,
  }),
  "trends.get": defineEndpoint({
    method: "GET",
    path: "/parents/:parentId/trends",
    summary: "Daily mood, recall, adherence and answered calls for a window",
    owner: "api",
    requestedBy: "web",
    params: ParentParams,
    query: TrendsQuery,
    response: Trends,
  }),

  // ---- Alerts ----
  "alerts.list": defineEndpoint({
    method: "GET",
    path: "/parents/:parentId/alerts",
    summary: "Alerts for a parent, newest first",
    owner: "api",
    requestedBy: "web",
    params: ParentParams,
    query: AlertListQuery,
    response: z.array(Alert),
  }),
  "alerts.resolve": defineEndpoint({
    method: "PATCH",
    path: "/alerts/:alertId",
    summary: "Mark an alert resolved",
    owner: "api",
    requestedBy: "web",
    params: AlertParams,
    body: ResolveAlertBody,
    response: Alert,
  }),

  // ---- Orders ----
  "orders.list": defineEndpoint({
    method: "GET",
    path: "/parents/:parentId/orders",
    summary: "Pending and past orders with this week's spend",
    owner: "api",
    requestedBy: "web",
    params: ParentParams,
    response: OrderList,
  }),
  "orders.decide": defineEndpoint({
    method: "POST",
    path: "/orders/:orderId/decision",
    summary: "Approve, reject or cancel a pending order",
    owner: "api",
    requestedBy: "web",
    params: OrderParams,
    body: OrderDecisionBody,
    response: Order,
  }),

  // ---- Calls and memories ----
  "calls.list": defineEndpoint({
    method: "GET",
    path: "/parents/:parentId/calls",
    summary: "Call log, newest first",
    owner: "api",
    requestedBy: "web",
    params: ParentParams,
    response: z.array(CallSummary),
  }),
  "calls.start": defineEndpoint({
    method: "POST",
    path: "/parents/:parentId/calls/start",
    summary: "Place a check-in call now (the Call now button)",
    owner: "voice",
    requestedBy: "web",
    params: ParentParams,
    response: StartCallResult,
  }),
  "stories.list": defineEndpoint({
    method: "GET",
    path: "/parents/:parentId/stories",
    summary: "Memory archive: stories she has told, newest first",
    owner: "api",
    requestedBy: "web",
    params: ParentParams,
    response: z.array(Story),
  }),

  // ---- Voice layer ----
  "agent.context": defineEndpoint({
    method: "GET",
    path: "/agent/context/:parentId",
    summary: "Variables for the master prompt at call start (spec §9.1)",
    owner: "api",
    requestedBy: "voice",
    params: ParentParams,
    query: AgentContextQuery,
    response: AgentContext,
  }),
} as const;

/** Every endpoint id, in registry order. Handy for scripts and tests. */
export const endpointIds = Object.keys(endpoints) as (keyof typeof endpoints)[];
