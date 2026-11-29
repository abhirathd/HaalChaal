import type {
  Admin,
  AgentContext,
  Alert,
  CallDetail,
  CallSummary,
  Medicine,
  MedicineStatus,
  Order,
  OrderSettings,
  ParentMessage,
  Parent,
  ParentFact,
  Story,
  TodaySnapshot,
  Topic,
  TrendPoint,
} from "@haalchaal/contracts";
import { MockError } from "../mock-error";

/** What the helper remembers between calls; agent.context adds the rest from the record. */
export type AgentMemory = Pick<
  AgentContext,
  "familyFacts" | "routine" | "knownStories" | "recentMood" | "recentSummary" | "festivalToday"
> & { voiceId: string };

/**
 * Everything the mock knows about one parent. Plain JSON on purpose, so the whole
 * database can be saved to sessionStorage and survive a reload during a demo.
 */
export interface ParentRecord {
  adminId: string;
  parent: Parent;
  medicines: Medicine[];
  /** Today's answer for each dose, keyed by doseKey(); a missing key means not asked yet. */
  doseStatuses: Record<string, MedicineStatus>;
  /** Today without the parts derived on every read (medicines, open alert count). */
  today: Omit<TodaySnapshot, "medicines" | "openAlertCount">;
  trendPoints: TrendPoint[];
  alerts: Alert[];
  orders: Order[];
  weeklySpentPaise: number;
  lastWeekSpentPaise: number;
  orderSettings: OrderSettings;
  calls: CallSummary[];
  callDetails: CallDetail[];
  stories: Story[];
  topics: Topic[];
  facts: ParentFact[];
  agentMemory: AgentMemory;
  /** Replies the admin sent through Maya, newest first. */
  messages: ParentMessage[];
  /** The call started with "Call now" that is still going; see live-call.ts. */
  liveCallId: string | null;
}

export interface MockDatabase {
  /** Bump when ParentRecord changes shape, so older saved data is replaced. */
  version: 2;
  /** India date the seed data was made for; older saved data is replaced. */
  seededOn: string;
  admins: Admin[];
  /** Email to password. Only a mock keeps passwords like this. */
  passwords: Record<string, string>;
  parents: Record<string, ParentRecord>;
}

/** Per-request details the mock reads besides params, query and body. */
export interface MockContext {
  token: string | null;
  now: Date;
}

const TOKEN_PREFIX = "tok_";

/** Fixed per admin, so a saved session stays valid after the mock database is rebuilt. */
export const tokenFor = (admin: Admin) => `${TOKEN_PREFIX}${admin.id}`;

export const doseKey = (medicineId: string, time: string) => `${medicineId}@${time}`;

export const newId = (prefix: string) => `${prefix}_${crypto.randomUUID().slice(0, 8)}`;

/** The signed-in admin, or a 401 like the real API. */
export function requireAdmin(db: MockDatabase, context: MockContext): Admin {
  const adminId = context.token?.startsWith(TOKEN_PREFIX)
    ? context.token.slice(TOKEN_PREFIX.length)
    : null;
  const admin = db.admins.find((candidate) => candidate.id === adminId);
  if (!admin) throw new MockError("UNAUTHORIZED", "Your session has ended. Sign in again.");
  return admin;
}

export function requireParent(db: MockDatabase, parentId: string): ParentRecord {
  const record = db.parents[parentId];
  if (!record) throw new MockError("NOT_FOUND", `Parent ${parentId}`);
  return record;
}

/** Finds an item by id across every parent, for routes like /medicines/:medicineId. */
export function requireOwned<Item extends { id: string }>(
  db: MockDatabase,
  pick: (record: ParentRecord) => Item[],
  id: string,
  label: string,
): { record: ParentRecord; item: Item } {
  for (const record of Object.values(db.parents)) {
    const item = pick(record).find((candidate) => candidate.id === id);
    if (item) return { record, item };
  }
  throw new MockError("NOT_FOUND", `${label} ${id}`);
}

export const replaceById = <Item extends { id: string }>(items: Item[], next: Item) =>
  items.map((item) => (item.id === next.id ? next : item));

export const removeById = <Item extends { id: string }>(items: Item[], id: string) =>
  items.filter((item) => item.id !== id);
