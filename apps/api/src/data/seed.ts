import { createSunitaFixtures, SUNITA_ID } from "@haalchaal/contracts/fixtures";
import type { Db } from "./db";
import type { ParentNotes } from "./parent-notes";

interface SeedOptions {
  now?: Date;
  /** The demo parent's real number. When set it is applied at every start, not only the first. */
  parentPhone?: string | null;
}

export const TODAY_KEY = `today:${SUNITA_ID}`;
/** Per-parent documents: a parent with none stored simply has none. */
export const parentNotesKey = (parentId: string) => `parent_notes:${parentId}`;
export const medicinesKey = (parentId: string) => `medicines:${parentId}`;

/**
 * Puts the Sunita demo data into the database the first time the API starts. Existing rows are
 * never overwritten, so Settings edits survive a restart.
 */
export async function seedDemoData(
  db: Db,
  { now = new Date(), parentPhone = null }: SeedOptions = {},
): Promise<void> {
  const fixtures = createSunitaFixtures(now);
  const profile = { ...fixtures.parent, ...(parentPhone ? { phone: parentPhone } : {}) };

  await db.query(
    "insert into parents (id, profile) values ($1, $2::text::jsonb) on conflict (id) do nothing",
    [SUNITA_ID, JSON.stringify(profile)],
  );
  if (parentPhone) {
    await db.query(
      `update parents set profile = jsonb_set(profile, '{phone}', to_jsonb($2::text)), updated_at = now()
       where id = $1 and profile->>'phone' is distinct from $2::text`,
      [SUNITA_ID, parentPhone],
    );
  }

  const { agentContext } = fixtures;
  const notes: ParentNotes = {
    familyFacts: agentContext.familyFacts,
    routine: agentContext.routine,
    topicsToAsk: agentContext.topicsToAsk,
    knownStories: agentContext.knownStories,
    recentMood: agentContext.recentMood,
    recentSummary: agentContext.recentSummary,
    ordering: agentContext.features.ordering,
    spendLimitPaise: agentContext.spendLimitPaise,
  };

  for (const [key, body] of [
    [TODAY_KEY, fixtures.todaySnapshot],
    [parentNotesKey(SUNITA_ID), notes],
    [medicinesKey(SUNITA_ID), fixtures.medicines],
  ] as const) {
    await db.query(
      "insert into seed_documents (key, body) values ($1, $2::text::jsonb) on conflict (key) do nothing",
      [key, JSON.stringify(body)],
    );
  }

  await db.query(
    `insert into seed_calls (id, parent_id, started_at, detail)
     select item->>'id', item->>'parentId', (item->>'startedAt')::timestamptz, item
     from jsonb_array_elements($1::text::jsonb) as item
     on conflict (id) do nothing`,
    [JSON.stringify(fixtures.callDetails)],
  );
}
