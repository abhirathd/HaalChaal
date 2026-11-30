# HollrAI calls, conversations and the call schedule

- Date: 2026-11-30
- Author: Abhirath Dubey (with Claude Code)
- Lane: api (touches voice-owned `calls.start`)
- Branch: api/hollr-calls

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
- Every make-call is sent with `ignore_calling_hours: true`, so a call the family asks for, or one
  on their schedule, is not held back by HollrAI's calling hours. The field is not in HollrAI's
  public request schema (`campaign_id`, `to`, `metadata`). If HollrAI rejects it, its answer is
  in the API terminal as a `[hollr] POST /v1/call/make-call answered 400` line.
- `parents.update` is built: Settings edits (call times, language, transcripts visible) are saved
  and the scheduler follows them. `parents.list`, `parents.get` and `agent.context` read the same
  saved profile.
- **Supabase (Postgres) is the only store.** There is no in-memory copy and no fallback: every read
  and write is a query, and the API will not start without `DATABASE_URL`. It uses `postgres`
  (one new dependency, plain SQL, no ORM) and PGlite and its socket server as test-only dependencies.
- Tables, created on first start (`data/schema.ts`):
  - `parents`: the demo parent's whole profile as jsonb, edited from Settings. Real columns come
    with the spec §16 model.
  - `started_calls`, `hollr_conversations`, `fired_call_slots`: calls we requested, HollrAI's
    records of them (kept whole as jsonb, so they can be mapped again once the real shape is
    known) and which schedule slots were dialled.
  - `seed_documents`, `seed_calls`: the Sunita demo data that stands in for features not built
    yet (today's medicines, meals and mood, agent context, past calls). Written once on first
    start and never overwritten; nothing updates them. Delete these when the real pipeline exists.
- **Row level security is on for every table, with no policies.** Supabase exposes `public`
  tables through its Data API, and these hold phone numbers and transcripts. The API connects
  directly as the owner, which is not subject to it. Do not add policies without thinking.
- `DEMO_PARENT_PHONE`, when set, is applied to the stored parent at every start.
- **JSON goes in through `$n::text::jsonb`, never `$n::jsonb`.** Given a string for a plain jsonb
  parameter, the `postgres` client encodes it a second time and stores a JSON string, which broke
  the first real start against Supabase (`cannot set path in scalar`). Running SQL straight on
  PGlite does not show this, so `data/postgres-client.test.ts` sends the same SQL through the
  real client to an in-process server; it fails on the old cast.
- A database error fails the request (500) instead of being hidden. The scheduler logs it and
  tries again at the next 30-second check.
- New folders: `apps/api/src/hollr/` (client), `apps/api/src/calls/` (service, mapping,
  schedule, scheduler, phone helpers), `apps/api/src/data/` (repository, seed, schema, client).
  58 API tests, all run against a real Postgres engine (PGlite); typecheck and all repo tests pass.
- **No live call status anywhere.** HollrAI gives no live status or transcript, and the guess the
  API made for a call that was on ("ringing", "in progress") stuck the status pill on "On the call
  0:00" for up to 12 minutes. Now:
  - The API only ever returns a call once it has finished (`completed`, `no_answer`, `dropped`).
    A call that is on is not listed, not returned by `calls.get`, and not counted in `today.get`.
    Nothing stops a call because another may be on: every request goes to HollrAI, so the same
    phone can be dialled twice (HollrAI's own limit of five calls at once still applies, and the
    scheduler retries a slot on its answer). A call with no conversation after the longest call
    time plus 2 minutes shows as not answered. A status word it does not know counts as finished
    when HollrAI recorded a length.
  - The web Today screen shows no call status at all: no polling, no clock, no status pill, no
    "did not pick up" or "spoke for" line, no "Call in progress" button, no sidebar. The top row
    is only the date and the Call now button, which shows one confirmation toast. The Calls week
    no longer says "Calling now". The pill, the status line, the live-call components and the
    unused island component were deleted. The next call time no longer shows in the top row.
  - The web's browser mocks still simulate a live call in mock mode only.
- Web (mocks): in auto mode `calls.start` is never mocked, so a call is not pretended when the
  API is down (it fails with an error instead). The web app also asks the API which endpoints
  exist three times before giving up, and warns in the console when it cannot reach it.
- An older `parent_settings` table from an earlier version of this branch may exist in Supabase.
  Nothing reads it any more; delete it in the Table Editor.

## Agent prompt, the call brief, and what HollrAI cannot do yet

- `apps/voice/prompts/master-prompt.md` is the static master prompt, exactly as written for us.
- `apps/voice/prompts/hollr-system-prompt.md` is the one to paste into the HollrAI agent's System
  Message: the master prompt without tools and without the bracketed system notes HollrAI never
  adds, ending in a `{{brief}}` placeholder. The brief is per call, so it is sent as metadata, not
  written into the prompt (see below). `fallback-brief-sunita.md` is a fixed brief to paste in place
  of the placeholder if HollrAI turns out not to substitute it; edit its last two lines (last call,
  recent mood) before each demo call.
- `agent/call-metadata.ts` builds the call's metadata: `brief` (the CALL BRIEF for this parent at
  this moment, tool-free), plus `parentId`, `callType` and `name`. `name` is always sent: it is
  the profile's "address them as" value, exactly as stored (Roman letters unless the profile
  holds Devanagari), the same value the brief says to address her as. `startCall` sends it with
  every make-call. The brief changes with the time (morning or evening: medicines due, meal
  asked about, next call) and with Settings. Medicines due come from her medicine times (seeded in
  `seed_documents`) within six hours after or two hours before the call.
- **Not yet confirmed: that HollrAI substitutes `{{brief}}` from metadata.** Its docs give no
  syntax. Test first (below).
- `apps/api/src/agent/call-brief.ts` builds the per-call CALL BRIEF that follows it (system prompt =
  master prompt + brief). Changed from the original: the "Output script" line and option are gone,
  because the master prompt says the brief never sets the script; lookups are typed so an
  unexpected value cannot print `undefined`. 24 tests.
- `agent.context` is now built per parent (`agent/agent-context.ts`): her profile (persona, tone,
  how she is addressed, language, conditions, memory flag, optional features follow Settings), her
  notes (family, routine, topics, stories, recent mood, last call; `data/parent-notes.ts`) and her
  medicines, each stored under her own parent id in `seed_documents`. A parent with nothing
  stored gets empty lists and an order mode of "approve each", never the demo parent's details.
  Only Sunita has notes and medicines, seeded; there is still no way to enter them (the Settings
  endpoints for medicines, topics and facts are unbuilt) and nothing fills recent mood or last call
  from real calls. The profile itself is still one demo parent (`readParent()` takes no id), so
  the rest of the API is not multi-parent yet. An older `agent_context:` row may remain in
  `seed_documents`; nothing reads it.
- Script rule: Hindi in the prompt files is Devanagari and English is Roman. The brief builder no
  longer writes Hindi examples, and Indian names in `fallback-brief-sunita.md` are Devanagari. The
  deliberate exceptions are the teaching example in the script rules and the parent's Roman-letter
  line in "Their words arrive in Roman letters". Names the brief gets from the dashboard (Maya,
  Aai, Rohan) are still Roman letters in the brief; the master prompt has the agent write them in
  Devanagari.
- Per HollrAI's public docs (read 2026-11-30):
  - There is no API to create, read, update or delete a campaign or an agent, a voice, a phone
    number or a knowledge base. The Agent page links to an "Agents API" at `/agents`, which 404s.
    Campaigns, agents and numbers are made in app.hollr.ai; Indian numbers need compliance
    approval first.
  - `metadata` on make-call is "forwarded to the call server". Nothing says the agent can read it.
    The Initial Message "supports system variables and custom variables", with no syntax given.
  - The Functions tab offers only built-in actions (end the call, transfer it). No custom tools.
    The master prompt's `log_medicine`, `create_order`, `raise_alert`, `schedule_retry`,
    `save_story` and `save_fact` have nothing to call, and the `[low confidence]`, `[silence]`,
    `[noise]` and `[call resumed]` notes it expects are never added.
  - Hindi and Marathi are not named anywhere in the docs. Webhook events and payloads are not
    documented.
  - One agent is "attached to" a campaign. Nothing says whether many parents can share one.
- The API has no accounts yet: `auth.*` and `parents.create` are still answered by the web app's
  browser mocks, so there is no "new account" event on the server to create an agent from.

## Contract changes

- None. Built `calls.list`, `calls.get`, `calls.start`, `today.get` (existing),
  `parents.update`. 8 of 32 endpoints are now built.

## Setup

Add to the root `.env` (not committed; I could not edit `.env.example`, so add the names there):

- `HOLLR_API_KEY` and `HOLLR_CAMPAIGN_ID`: both needed, or calling stays off and `calls.start`
  says so.
- `DEMO_PARENT_PHONE`: Sunita's real number, in place of the placeholder in the fixtures.
- `DATABASE_URL` (required): in Supabase, Project > Connect, copy the **Session pooler** string (not the
  direct one: it is IPv6-only on the free plan and fails on most home networks), fill in the
  database password (URL-encode any special characters). Never paste it in chat or commit it.
- Optional: `HOLLR_BASE_URL` (default `https://api.hollr.ai`), `SCHEDULER=off`.

Run the API and the web app with `VITE_API_MODE=auto`, and use the seeded parent (Sunita).

## Checking that HollrAI reads the brief from metadata

HollrAI documents no placeholder syntax, so test before relying on it:

1. In the agent, set the Initial Message to `Test {{callType}} {{name}}` and click Call Aai now.
   If the conversation shows "Test daily_checkin Aai", `{{key}}` works for metadata keys. If it
   shows the braces, or nothing, try `{{metadata.name}}` and `{name}`, and ask HollrAI.
2. Put the working form in the System Message in place of `{{brief}}`. For one test call, add this
   line above the master prompt: "For this test only, say which medicines are due according to the
   brief, then say goodbye." A morning call should name Metformin and Amlodipine; an evening call
   only Metformin. Then remove the line.
3. If nothing can be made to work, paste `fallback-brief-sunita.md` in place of the placeholder.

## Debugging a call that did not happen

- **The terminal running `pnpm dev`** has the detail. API lines start with `apps/api dev:`.
  Each request shows as `--> POST /api/parents/par_sunita/calls/start 500 12ms`, followed by:
  - `[store]`: connecting to the database.
  - `[hollr]`: every call asked for (number masked to its last four digits) and what HollrAI
    answered. A refusal shows its status and body, which the dashboard does not.
  - `[calls]`: trouble reading conversations back from HollrAI.
  - `[scheduler]`: each scheduled call placed, or why one was not.
  - `[api]`: any server failure, with the route and the reason.
- **The browser** (DevTools): Console shows `[api] mode=auto. Live: …`, the endpoints that really
  go to the API (`calls.start` should be there), and warns if the API did not answer. Network shows
  the `start` request with its status and response.
- **Local, "The HaalChaal server on this computer is not answering"**: the API is not running or
  crashed. Look at its terminal, fix the cause, and reload the page.
- **HollrAI** (app.hollr.ai): its conversations list shows whether the call reached it.
- **Supabase** Table Editor: `started_calls` and `hollr_conversations` show what was recorded.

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
- A call shows on the dashboard only after HollrAI's record of it says it finished. If HollrAI's
  status words for a finished call are none we recognise and it records no length, the call stays
  hidden until the longest call time plus 2 minutes has passed.
- No retry after an unanswered call yet (the screens promise one after 30 minutes).
- Medicines, meals, mood, trends, alerts and stories are still seed data (stored in Supabase but
  not real). The call list shows the seeded history under the real calls. Nothing parses the
  transcripts yet. The seeded board's dates are those of the first start; `today.get` shows
  today's date and the real call state over it.
- The other 24 endpoints (alerts, orders, medicines, stories, trends, auth...) are still answered
  by the web app's browser mocks, which keep their own data in the browser. That data is not in
  Supabase until the API builds those endpoints.
- The API serves one demo parent. The conversations read at a time are the newest 50.
- A conversation belongs to Sunita when its number matches hers (or has no number). One campaign
  can serve other numbers, but only hers appear.
- Supabase's free plan pauses a project after a week of no use; open the dashboard and restore it
  before a demo.
- Mocked parents created in the web wizard get 404 from the real calls endpoints in auto mode.
- `pnpm check` fails at the format step on 67 files I did not touch (`core.autocrlf=true` here
  turns them to CRLF). Lint, typecheck and tests pass.

## Next steps

- [ ] (api) Make one real call, read the conversation HollrAI returns, fix the status and
      message mapping.
- [ ] (api) Retry an unanswered call once after 30 minutes.
- [ ] (api) Parse transcripts after each call into medicines, meals, mood, alerts and stories.
- [ ] (api) Grow `parents` and the seed tables into the spec §16 model (medicines, mood and
      memory scores, alerts, orders, stories...) and build the remaining 24 endpoints on it, so
      the web app's browser mocks can go. Add Drizzle then.
- [ ] (api) Missed-call callback: HollrAI's docs do not describe it.

## Needs from others

- (hollr) The "Agents API" the Agent page links to: create, update and delete a campaign and an
  agent (voice id, languages, initial and system message, keywords, webhook), and attach a phone
  number. Also: how `metadata` or contact fields reach the prompt, with the placeholder syntax; whether
  custom functions can call our HTTPS endpoint, with the request format; the webhook payload and
  signing; the supported languages and voice ids; whether one agent or number can serve many
  campaigns.

- (voice) Confirm `calls.start` can live in the API as a HollrAI request, or take it over.
- (voice) Webhook payload and the agent Functions format from HollrAI, for mid-call emergency
  alerts. Not documented publicly.
