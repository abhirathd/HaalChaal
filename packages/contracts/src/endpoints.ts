import { z } from "zod";
import { defineEndpoint } from "./define";
import { AgentContext, AgentContextQuery } from "./schemas/agent";
import { Alert, AlertListQuery, AlertParams, ResolveAlertBody } from "./schemas/alerts";
import { Admin, Session, SignInBody, SignUpBody } from "./schemas/auth";
import { Billing } from "./schemas/billing";
import { CallDetail, CallParams, CallSummary, StartCallResult, Story } from "./schemas/calls";
import {
  CreateTopicBody,
  FactParams,
  Medicine,
  MedicineInput,
  MedicineParams,
  ParentFact,
  Topic,
  TopicParams,
  UpdateFactBody,
  UpdateMedicineBody,
} from "./schemas/care";
import { Deleted, ParentParams } from "./schemas/common";
import { CreateMessageBody, ParentMessage } from "./schemas/messages";
import {
  Order,
  OrderDecisionBody,
  OrderList,
  OrderParams,
  OrderSettings,
  OrderSettingsBody,
} from "./schemas/orders";
import { CreateParentBody, Parent, ParentSummary, UpdateParentBody } from "./schemas/parent";
import { TodaySnapshot } from "./schemas/today";
import { Trends, TrendsQuery } from "./schemas/trends";

/**
 * The endpoint registry. Ids are "<resource>.<action>".
 *
 * To add an endpoint, follow docs/api/CONTRACTS.md (or run /new-endpoint in Claude Code).
 * Keep the groups and the order below stable so diffs stay readable.
 */
export const endpoints = {
  // ---- Auth ----
  "auth.signUp": defineEndpoint({
    method: "POST",
    path: "/auth/sign-up",
    summary: "Create an admin account and start a session",
    owner: "api",
    requestedBy: "web",
    body: SignUpBody,
    response: Session,
  }),
  "auth.signIn": defineEndpoint({
    method: "POST",
    path: "/auth/sign-in",
    summary: "Start a session with email and password",
    owner: "api",
    requestedBy: "web",
    body: SignInBody,
    response: Session,
  }),
  "auth.me": defineEndpoint({
    method: "GET",
    path: "/auth/me",
    summary: "The admin the bearer token belongs to; 401 when the session has ended",
    owner: "api",
    requestedBy: "web",
    response: Admin,
  }),
  "billing.get": defineEndpoint({
    method: "GET",
    path: "/billing",
    summary: "The signed-in admin's plan, minutes used this month and credit left",
    owner: "api",
    requestedBy: "web",
    response: Billing,
  }),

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
  "parents.create": defineEndpoint({
    method: "POST",
    path: "/parents",
    summary: "Onboarding wizard: add a parent with her first medicines",
    owner: "api",
    requestedBy: "web",
    body: CreateParentBody,
    response: Parent,
  }),
  "parents.update": defineEndpoint({
    method: "PATCH",
    path: "/parents/:parentId",
    summary: "Settings: change profile, persona, schedule or features",
    owner: "api",
    requestedBy: "web",
    params: ParentParams,
    body: UpdateParentBody,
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
  "orderSettings.get": defineEndpoint({
    method: "GET",
    path: "/parents/:parentId/order-settings",
    summary: "Approval mode, buffer, weekly limit, categories and restrictions",
    owner: "api",
    requestedBy: "web",
    params: ParentParams,
    response: OrderSettings,
  }),
  "orderSettings.update": defineEndpoint({
    method: "PUT",
    path: "/parents/:parentId/order-settings",
    summary: "Replace the ordering rules for a parent",
    owner: "api",
    requestedBy: "web",
    params: ParentParams,
    body: OrderSettingsBody,
    response: OrderSettings,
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
  "calls.get": defineEndpoint({
    method: "GET",
    path: "/calls/:callId",
    summary: "One call with its transcript (null when transcripts are hidden)",
    owner: "api",
    requestedBy: "web",
    params: CallParams,
    response: CallDetail,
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
  "messages.create": defineEndpoint({
    method: "POST",
    path: "/parents/:parentId/messages",
    summary: "Reply through Maya: a message she passes on at the next call",
    owner: "api",
    requestedBy: "web",
    params: ParentParams,
    body: CreateMessageBody,
    response: ParentMessage,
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

  // ---- Care settings: medicines, topics, learned facts ----
  "medicines.list": defineEndpoint({
    method: "GET",
    path: "/parents/:parentId/medicines",
    summary: "Medicines with dose times, stock and chemist",
    owner: "api",
    requestedBy: "web",
    params: ParentParams,
    response: z.array(Medicine),
  }),
  "medicines.create": defineEndpoint({
    method: "POST",
    path: "/parents/:parentId/medicines",
    summary: "Add a medicine",
    owner: "api",
    requestedBy: "web",
    params: ParentParams,
    body: MedicineInput,
    response: Medicine,
  }),
  "medicines.update": defineEndpoint({
    method: "PATCH",
    path: "/medicines/:medicineId",
    summary: "Change a medicine's dose, times, stock or chemist",
    owner: "api",
    requestedBy: "web",
    params: MedicineParams,
    body: UpdateMedicineBody,
    response: Medicine,
  }),
  "medicines.delete": defineEndpoint({
    method: "DELETE",
    path: "/medicines/:medicineId",
    summary: "Stop a medicine",
    owner: "api",
    requestedBy: "web",
    params: MedicineParams,
    response: Deleted,
  }),
  "topics.list": defineEndpoint({
    method: "GET",
    path: "/parents/:parentId/topics",
    summary: "Parts of her life the helper asks about",
    owner: "api",
    requestedBy: "web",
    params: ParentParams,
    response: z.array(Topic),
  }),
  "topics.create": defineEndpoint({
    method: "POST",
    path: "/parents/:parentId/topics",
    summary: "Add a topic to ask about",
    owner: "api",
    requestedBy: "web",
    params: ParentParams,
    body: CreateTopicBody,
    response: Topic,
  }),
  "topics.delete": defineEndpoint({
    method: "DELETE",
    path: "/topics/:topicId",
    summary: "Stop asking about a topic",
    owner: "api",
    requestedBy: "web",
    params: TopicParams,
    response: Deleted,
  }),
  "facts.list": defineEndpoint({
    method: "GET",
    path: "/parents/:parentId/facts",
    summary: "Facts the helper has learned, confirmed or waiting for review",
    owner: "api",
    requestedBy: "web",
    params: ParentParams,
    response: z.array(ParentFact),
  }),
  "facts.update": defineEndpoint({
    method: "PATCH",
    path: "/facts/:factId",
    summary: "Confirm or correct a learned fact",
    owner: "api",
    requestedBy: "web",
    params: FactParams,
    body: UpdateFactBody,
    response: ParentFact,
  }),
  "facts.delete": defineEndpoint({
    method: "DELETE",
    path: "/facts/:factId",
    summary: "Delete a learned fact that is wrong",
    owner: "api",
    requestedBy: "web",
    params: FactParams,
    response: Deleted,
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
