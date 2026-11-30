# HollrAI calls, conversations and the call schedule

- Date: 2026-11-30
- Author: Abhirath Dubey (with Claude Code)
- Lane: api (touches voice-owned `calls.start`)
- Branch: web/screens-wave-1 (not yet on its own branch; move it to `api/hollr-calls` before the PR)

## What changed

- The API places real phone calls through HollrAI: `calls.start` (the Call Aai now button) and a
  scheduler that dials at the call times saved in Settings. It checks every 30 seconds, skips a
  slot more than 10 minutes late (so a restart never dials the 08:00 call at noon), and never
  repeats a slot after a restart.
- Conversations and transcripts come from HollrAI. `calls.list`, `calls.get` and `today.get`
  read the campaign's conversations (at most every 4 seconds, since the dashboard polls a live
  call every 2 seconds and HollrAI allows 60 requests a minute) and map them to `CallDetail`.
  No webhook and no public URL are needed: it polls.
- A call we start is linked to its conversation by phone number and time, because `make-call`
  returns no call id and the conversation has no metadata field. The call keeps the id the
  dashboard already holds.
- `parents.update` is built: Settings edits (call times, language, transcripts visible) are saved
  and the scheduler follows them. `parents.list`, `parents.get` and `agent.context` read the same
  saved profile.
- **Supabase (Postgres) holds what must survive a restart**, through `postgres` (one new
  dependency, plain SQL, no ORM: four small tables did not justify Drizzle yet) and PGlite as a
  test-only dependency. Tables, created on first start: `started_calls`, `hollr_conversations`
  (HollrAI's records kept whole as jsonb, so they can be mapped again once the real shape is
  known), `fired_call_slots`, `parent_settings` (Settings edits laid over the fixtures).
- **Row level security is on for every table, with no policies.** Supabase exposes `public`
  tables through its Data API, and these hold phone numbers and transcripts. The API connects
  directly as the owner, which is not subject to it. Do not add policies without thinking.
- The store reads from memory and writes through to the database. A failed save is logged and the
  call carries on from memory, so a database hiccup never breaks a live call. A bad
  `DATABASE_URL` stops the API at start-up with what to check. With no `DATABASE_URL` it runs in
  memory and says so.
- New folders: `apps/api/src/hollr/` (client), `apps/api/src/calls/` (service, mapping,
  schedule, scheduler, phone helpers), `apps/api/src/data/` (store, Postgres persistence, schema).
  60 API tests, including the real SQL run in PGlite; typecheck and all repo tests pass.

## Contract changes

- None. Built `calls.list`, `calls.get`, `calls.start`, `today.get` (existing),
  `parents.update`. 8 of 32 endpoints are now built.

## Setup

Add to the root `.env` (not committed; I could not edit `.env.example`, so add the names there):

- `HOLLR_API_KEY` and `HOLLR_CAMPAIGN_ID`: both needed, or calling stays off and `calls.start`
  says so.
- `DEMO_PARENT_PHONE`: Sunita's real number, in place of the placeholder in the fixtures.
- `DATABASE_URL`: in Supabase, Project > Connect, copy the **Session pooler** string (not the
  direct one: it is IPv6-only on the free plan and fails on most home networks), fill in the
  database password (URL-encode any special characters). Never paste it in chat or commit it.
- Optional: `HOLLR_BASE_URL` (default `https://api.hollr.ai`), `SCHEDULER=off`.

Run the API and the web app with `VITE_API_MODE=auto`, and use the seeded parent (Sunita).

## Not done or known issues

- **Not tried against HollrAI yet.** No API key was available. The client and mapping follow the
  OpenAPI spec and are tested with fakes only.
- **Not tried against Supabase yet.** No project or connection string was available. The SQL is
  tested in PGlite (a real Postgres engine); what no test covers is the `postgres` client talking
  to Supabase's pooler (SSL, `prepare: false`). If the first start fails, the log says what to
  check.
- HollrAI does not document conversation status words or the shape of `messages`. The mapping
  guesses on meaning (`completed`, `in-progress`, `no-answer`, `failed` and similar) and reads
  common field names (`role`/`speaker`, `content`/`text`, `language`, `timestamp`). After the
  first real call, read one conversation and tighten `calls/map-conversation.ts`.
- The live "On the call" stage only appears if HollrAI creates the conversation when the call
  connects. If it creates it afterwards, the dashboard shows "Ringing" until the call ends.
  A call that never shows up is shown as not answered after the longest call time plus 2 minutes.
- No retry after an unanswered call yet (the screens promise one after 30 minutes).
- Medicines, meals, mood, trends, alerts and stories are still the fixtures. The call list shows
  the fixture history under the real calls. Nothing parses the transcripts yet.
- A conversation belongs to Sunita when its number matches hers (or has no number). One campaign
  can serve other numbers, but only hers appear.
- One API process only: the store reads from its own memory copy, so two instances would not see
  each other's changes. Supabase's free plan pauses a project after a week of no use; open the
  dashboard and restore it before a demo.
- Mocked parents created in the web wizard get 404 from the real calls endpoints in auto mode.
- `pnpm check` fails at the format step on 67 files I did not touch (`core.autocrlf=true` here
  turns them to CRLF). Lint, typecheck and tests pass.

## Next steps

- [ ] (api) Make one real call, read the conversation HollrAI returns, fix the status and
      message mapping.
- [ ] (api) Retry an unanswered call once after 30 minutes.
- [ ] (api) Parse transcripts after each call into medicines, meals, mood, alerts and stories.
- [ ] (api) Grow the four interim tables into the spec §16 model (parents, calls, medicines,
      mood and memory scores...) and read from the database instead of memory; add Drizzle then.
- [ ] (api) Missed-call callback: HollrAI's docs do not describe it.

## Needs from others

- (voice) Confirm `calls.start` can live in the API as a HollrAI request, or take it over.
- (voice) Webhook payload and the agent Functions format from HollrAI, for mid-call emergency
  alerts. Not documented publicly.
