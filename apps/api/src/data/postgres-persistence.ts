import { UpdateParentBody } from "@haalchaal/contracts";
import { HollrConversation } from "../hollr/client";
import type { Db, Row } from "./db";
import { emptyState, StartedCall, type PersistedState, type Persistence } from "./persisted-state";
import { SCHEMA_STATEMENTS } from "./schema";

/** The newest conversations kept in memory; older ones stay in the table. */
const CONVERSATIONS_LOADED = 200;

const toIso = (value: unknown): string =>
  (value instanceof Date ? value : new Date(String(value))).toISOString();

const parseStartedCall = (row: Row) =>
  StartedCall.safeParse({
    id: row.id,
    type: row.call_type,
    startedAt: toIso(row.started_at),
    conversationId: row.conversation_id,
  });

/** Creates the tables if they are missing, then keeps the state in Postgres (Supabase). */
export async function openPostgresPersistence(db: Db): Promise<Persistence> {
  for (const statement of SCHEMA_STATEMENTS) await db.query(statement);

  return {
    async load(parentId): Promise<PersistedState> {
      const [calls, conversations, slots, settings] = await Promise.all([
        db.query(
          "select id, call_type, started_at, conversation_id from started_calls order by started_at desc",
        ),
        db.query("select payload from hollr_conversations order by synced_at desc limit $1", [
          CONVERSATIONS_LOADED,
        ]),
        db.query("select slot from fired_call_slots"),
        db.query("select patch from parent_settings where parent_id = $1", [parentId]),
      ]);

      // A row that no longer fits its schema is skipped, not allowed to stop the API starting.
      const patch = UpdateParentBody.safeParse(settings[0]?.patch ?? {});
      return {
        ...emptyState(),
        parentPatch: patch.success ? patch.data : {},
        startedCalls: calls.flatMap((row) => {
          const parsed = parseStartedCall(row);
          return parsed.success ? [parsed.data] : [];
        }),
        conversations: conversations.flatMap((row) => {
          const parsed = HollrConversation.safeParse(row.payload);
          return parsed.success ? [parsed.data] : [];
        }),
        firedSlots: slots.map((row) => String(row.slot)),
      };
    },

    async saveParentPatch(parentId, patch) {
      await db.query(
        `insert into parent_settings (parent_id, patch) values ($1, $2::jsonb)
         on conflict (parent_id) do update set patch = excluded.patch, updated_at = now()`,
        [parentId, JSON.stringify(patch)],
      );
    },

    async addStartedCall(call, keepAfter) {
      await db.query(
        `insert into started_calls (id, call_type, started_at, conversation_id)
         values ($1, $2, $3::timestamptz, $4) on conflict (id) do nothing`,
        [call.id, call.type, call.startedAt, call.conversationId],
      );
      await db.query("delete from started_calls where started_at < $1::timestamptz", [
        keepAfter.toISOString(),
      ]);
    },

    async linkConversation(callId, conversationId) {
      await db.query("update started_calls set conversation_id = $2 where id = $1", [
        callId,
        conversationId,
      ]);
    },

    async saveConversations(conversations) {
      if (conversations.length === 0) return;
      await db.query(
        `insert into hollr_conversations (id, payload)
         select item->>'id', item from jsonb_array_elements($1::jsonb) as item
         on conflict (id) do update set payload = excluded.payload, synced_at = now()`,
        [JSON.stringify(conversations)],
      );
    },

    async addFiredSlot(slot) {
      await db.query(
        "insert into fired_call_slots (slot) values ($1) on conflict (slot) do nothing",
        [slot],
      );
      await db.query("delete from fired_call_slots where fired_at < now() - interval '2 days'");
    },
  };
}
