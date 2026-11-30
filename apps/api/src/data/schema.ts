export const TABLE_NAMES = [
  "parents",
  "seed_documents",
  "seed_calls",
  "started_calls",
  "hollr_conversations",
  "fired_call_slots",
] as const;

/**
 * The tables the API keeps, created on first start, one statement each. Spec §16 grows from
 * here: `parents` keeps the whole profile as jsonb for now, and becomes real columns, plus
 * medicines, mood scores and the rest, when the full data model arrives.
 *
 * - `parents`: the demo parent's profile, edited from Settings.
 * - `seed_documents`, `seed_calls`: demo data that stands in for features not built yet (today's
 *   medicines and mood, past calls). Written once on first start; nothing updates them.
 * - `started_calls`, `hollr_conversations`, `fired_call_slots`: real calls, HollrAI's records of
 *   them (kept whole as jsonb), and which schedule slots have been dialled.
 *
 * Row level security is on with no policies. Supabase exposes every table in `public` through its
 * Data API, and these tables hold phone numbers and transcripts of calls with elderly parents:
 * with no policy, the public anon key can read and write none of it. The API connects directly
 * as the database owner, which is not subject to row level security.
 */
export const SCHEMA_STATEMENTS: readonly string[] = [
  `create table if not exists parents (
    id text primary key,
    profile jsonb not null,
    updated_at timestamptz not null default now()
  )`,
  `create table if not exists seed_documents (
    key text primary key,
    body jsonb not null
  )`,
  `create table if not exists seed_calls (
    id text primary key,
    parent_id text not null,
    started_at timestamptz not null,
    detail jsonb not null
  )`,
  `create table if not exists started_calls (
    id text primary key,
    call_type text not null,
    started_at timestamptz not null,
    conversation_id text
  )`,
  `create table if not exists hollr_conversations (
    id text primary key,
    payload jsonb not null,
    synced_at timestamptz not null default now()
  )`,
  `create table if not exists fired_call_slots (
    slot text primary key,
    fired_at timestamptz not null default now()
  )`,
  ...TABLE_NAMES.map((table) => `alter table ${table} enable row level security`),
];
