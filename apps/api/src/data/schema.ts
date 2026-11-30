const TABLES = ["started_calls", "hollr_conversations", "fired_call_slots", "parent_settings"];

/**
 * The tables the API keeps today, created on first start, one statement each. Spec §16 grows
 * from here: when the full data model arrives (parents, calls, medicines...), these become real
 * tables behind the same repository.
 *
 * Row level security is on with no policies. Supabase exposes every table in `public` through its
 * Data API, and these tables hold phone numbers and transcripts of calls with elderly parents:
 * with no policy, the public anon key can read and write none of it. The API connects directly
 * as the database owner, which is not subject to row level security.
 */
export const SCHEMA_STATEMENTS: readonly string[] = [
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
  `create table if not exists parent_settings (
    parent_id text primary key,
    patch jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now()
  )`,
  ...TABLES.map((table) => `alter table ${table} enable row level security`),
];
