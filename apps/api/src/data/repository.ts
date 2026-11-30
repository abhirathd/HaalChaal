import {
  CallDetail,
  Medicine,
  Parent,
  TodaySnapshot,
  type UpdateParentBody,
} from "@haalchaal/contracts";
import { SUNITA_ID } from "@haalchaal/contracts/fixtures";
import { z } from "zod";
import { HollrConversation } from "../hollr/client";
import type { Db, Row } from "./db";
import { emptyParentNotes, ParentNotes } from "./parent-notes";
import { SCHEMA_STATEMENTS } from "./schema";
import { medicinesKey, parentNotesKey, seedDemoData, TODAY_KEY } from "./seed";
import { StartedCall } from "./started-call";

/** The newest conversations read at a time: enough for the call log, light enough to poll. */
const CONVERSATIONS_READ = 50;

/**
 * Everything the API keeps, in Supabase. There is no copy in memory: every read and write is a
 * query. One demo parent for now; the full model (spec §16) replaces the jsonb profile.
 */
export interface Repository {
  readParent(): Promise<Parent>;
  updateParent(patch: UpdateParentBody): Promise<Parent>;
  /** Today's board as seeded: medicines, meals and mood stand in until calls are analysed. */
  readTodaySnapshot(): Promise<TodaySnapshot>;
  /** What is known about this parent for the call brief; empty when nothing is stored for her. */
  readParentNotes(parentId: string): Promise<ParentNotes>;
  /** This parent's medicines with their dose times; none when nothing is stored for her. */
  readMedicines(parentId: string): Promise<Medicine[]>;
  /** Past calls that stand in for history until there is some. Newest first. */
  seedCalls(): Promise<CallDetail[]>;
  startedCalls(): Promise<StartedCall[]>;
  /** Saves a requested call and forgets requests started before `keepAfter`. */
  addStartedCall(call: StartedCall, keepAfter: Date): Promise<void>;
  /** `claims` maps a requested call's id to the HollrAI conversation that is it. */
  linkConversations(claims: ReadonlyMap<string, string>): Promise<void>;
  /** HollrAI's newest conversations, newest first. */
  conversations(): Promise<HollrConversation[]>;
  saveConversations(fresh: readonly HollrConversation[]): Promise<void>;
  /** Schedule slots already dialled, like "2026-11-30T08:00". */
  firedSlots(): Promise<string[]>;
  markSlotFired(slot: string): Promise<void>;
}

interface OpenOptions {
  now?: Date;
  parentPhone?: string | null;
}

/** Creates the tables if they are missing, seeds the demo data once, and opens the repository. */
export async function openRepository(db: Db, options: OpenOptions = {}): Promise<Repository> {
  for (const statement of SCHEMA_STATEMENTS) await db.query(statement);
  await seedDemoData(db, options);
  return createRepository(db);
}

function readOne(rows: Row[], column: string, what: string): unknown {
  const row = rows[0];
  if (!row) throw new Error(`${what} is missing from the database`);
  return row[column];
}

function createRepository(db: Db): Repository {
  const readSeed = async (key: string) =>
    readOne(await db.query("select body from seed_documents where key = $1", [key]), "body", key);

  /** A document that may not exist: undefined when nothing is stored under `key`. */
  const readSeedIfAny = async (key: string): Promise<unknown> =>
    (await db.query("select body from seed_documents where key = $1", [key]))[0]?.body;

  return {
    async readParent() {
      const rows = await db.query("select profile from parents where id = $1", [SUNITA_ID]);
      return Parent.parse(readOne(rows, "profile", "The demo parent"));
    },

    async updateParent(patch) {
      const rows = await db.query(
        "update parents set profile = profile || $2::text::jsonb, updated_at = now() where id = $1 returning profile",
        [SUNITA_ID, JSON.stringify(patch)],
      );
      return Parent.parse(readOne(rows, "profile", "The demo parent"));
    },

    async readTodaySnapshot() {
      return TodaySnapshot.parse(await readSeed(TODAY_KEY));
    },

    async readParentNotes(parentId) {
      const stored = await readSeedIfAny(parentNotesKey(parentId));
      return stored === undefined ? emptyParentNotes : ParentNotes.parse(stored);
    },

    async readMedicines(parentId) {
      const stored = await readSeedIfAny(medicinesKey(parentId));
      return stored === undefined ? [] : z.array(Medicine).parse(stored);
    },

    async seedCalls() {
      const rows = await db.query(
        "select detail from seed_calls where parent_id = $1 order by started_at desc",
        [SUNITA_ID],
      );
      return rows.map((row) => CallDetail.parse(row.detail));
    },

    async startedCalls() {
      const rows = await db.query(
        "select id, call_type, started_at, conversation_id from started_calls order by started_at desc",
      );
      // A row that no longer fits its schema is skipped, not allowed to break the call log.
      return rows.flatMap((row) => {
        const parsed = StartedCall.safeParse({
          id: row.id,
          type: row.call_type,
          startedAt: (row.started_at instanceof Date
            ? row.started_at
            : new Date(String(row.started_at))
          ).toISOString(),
          conversationId: row.conversation_id,
        });
        return parsed.success ? [parsed.data] : [];
      });
    },

    async addStartedCall(call, keepAfter) {
      await db.query(
        `insert into started_calls (id, call_type, started_at, conversation_id)
         values ($1, $2, $3::text::timestamptz, $4) on conflict (id) do nothing`,
        [call.id, call.type, call.startedAt, call.conversationId],
      );
      await db.query("delete from started_calls where started_at < $1::text::timestamptz", [
        keepAfter.toISOString(),
      ]);
    },

    async linkConversations(claims) {
      await Promise.all(
        [...claims].map(([callId, conversationId]) =>
          db.query("update started_calls set conversation_id = $2 where id = $1", [
            callId,
            conversationId,
          ]),
        ),
      );
    },

    async conversations() {
      const rows = await db.query(
        "select payload from hollr_conversations order by payload->>'createdAt' desc nulls last limit $1",
        [CONVERSATIONS_READ],
      );
      return rows.flatMap((row) => {
        const parsed = HollrConversation.safeParse(row.payload);
        return parsed.success ? [parsed.data] : [];
      });
    },

    async saveConversations(fresh) {
      if (fresh.length === 0) return;
      await db.query(
        `insert into hollr_conversations (id, payload)
         select item->>'id', item from jsonb_array_elements($1::text::jsonb) as item
         on conflict (id) do update set payload = excluded.payload, synced_at = now()
         where hollr_conversations.payload is distinct from excluded.payload`,
        [JSON.stringify(fresh)],
      );
    },

    async firedSlots() {
      const rows = await db.query("select slot from fired_call_slots");
      return rows.map((row) => String(row.slot));
    },

    async markSlotFired(slot) {
      await db.query(
        "insert into fired_call_slots (slot) values ($1) on conflict (slot) do nothing",
        [slot],
      );
      await db.query("delete from fired_call_slots where fired_at < now() - interval '2 days'");
    },
  };
}
