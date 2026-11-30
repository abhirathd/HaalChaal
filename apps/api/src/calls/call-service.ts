import { randomUUID } from "node:crypto";
import type { CallDetail, CallState, CallSummary, CallType, Parent } from "@haalchaal/contracts";
import { istDate, istDateTimeAfter } from "@haalchaal/contracts/fixtures";
import { buildCallMetadata } from "../agent/call-metadata";
import type { Repository } from "../data/repository";
import type { StartedCall } from "../data/started-call";
import type { HollrClient, HollrConversation } from "../hollr/client";
import { HttpError } from "../lib/http-error";
import { isFinished, mapConversation, mapStatus } from "./map-conversation";
import { lastTenDigits, toE164 } from "./phone";
import { nextCallAt } from "./schedule";

/** HollrAI allows 60 requests a minute and the dashboard polls a live call every 2 seconds. */
const SYNC_INTERVAL_MS = 4000;
const KEEP_STARTED_CALLS_MS = 7 * 24 * 60 * 60 * 1000;
/** A conversation counts as ours if it was created this close to, or after, the request. */
const MATCH_BEFORE_MS = 60_000;
/** A call that has not shown up as a conversation is "queued", then "ringing" after this. */
const RINGING_AFTER_SECONDS = 8;

export interface CallService {
  /** Rings the parent now through HollrAI. */
  startCall(type: CallType): Promise<{ callId: string }>;
  list(): Promise<CallSummary[]>;
  get(callId: string): Promise<CallDetail | null>;
  /** Today's last finished call as the board shows it; null when none has finished today. */
  todayState(): Promise<CallState | null>;
}

interface ServiceOptions {
  repository: Repository;
  /** null while HOLLR_API_KEY or HOLLR_CAMPAIGN_ID is missing. */
  hollr: HollrClient | null;
  now?: () => Date;
}

const toSummary = ({
  id,
  type,
  direction,
  status,
  startedAt,
  durationSeconds,
  languages,
  summary,
}: CallDetail): CallSummary => ({
  id,
  type,
  direction,
  status,
  startedAt,
  durationSeconds,
  languages,
  summary,
});

const newestFirst = (a: CallDetail, b: CallDetail) => b.startedAt.localeCompare(a.startedAt);

const createdAtMs = (conversation: HollrConversation) => Date.parse(conversation.createdAt ?? "");

/** A conversation is hers when its numbers match, or when HollrAI gave no number to compare. */
function belongsTo(conversation: HollrConversation, parent: Parent): boolean {
  const numbers = [conversation.toNumber, conversation.fromNumber].filter(
    (number): number is string => Boolean(number),
  );
  return (
    numbers.length === 0 || numbers.some((n) => lastTenDigits(n) === lastTenDigits(parent.phone))
  );
}

export function createCallService({
  repository,
  hollr,
  now = () => new Date(),
}: ServiceOptions): CallService {
  let lastSyncAt = 0;
  let activeSync: Promise<void> | null = null;

  /** Links each requested call to the conversation HollrAI created for it. */
  async function claimConversations() {
    const [parent, startedCalls, conversations] = await Promise.all([
      repository.readParent(),
      repository.startedCalls(),
      repository.conversations(),
    ]);
    const taken = new Set(
      startedCalls.flatMap((call) => (call.conversationId ? [call.conversationId] : [])),
    );
    const claims = new Map<string, string>();

    for (const started of startedCalls) {
      if (started.conversationId) continue;
      const startedMs = Date.parse(started.startedAt);
      const match = conversations
        .filter(
          (conversation) =>
            !taken.has(conversation.id) &&
            belongsTo(conversation, parent) &&
            createdAtMs(conversation) >= startedMs - MATCH_BEFORE_MS,
        )
        .sort((a, b) => createdAtMs(a) - createdAtMs(b))[0];
      if (!match) continue;
      taken.add(match.id);
      claims.set(started.id, match.id);
    }

    if (claims.size > 0) await repository.linkConversations(claims);
  }

  /** Reads HollrAI at most every few seconds. A failure keeps the last list and is logged. */
  async function sync(): Promise<void> {
    if (!hollr) return;
    if (activeSync) return activeSync;
    if (now().getTime() - lastSyncAt < SYNC_INTERVAL_MS) return;

    activeSync = hollr
      .listConversations()
      .then(async (list) => {
        await repository.saveConversations(list);
        await claimConversations();
      })
      .catch((error: unknown) =>
        console.error("[calls] could not read conversations from HollrAI", error),
      )
      .finally(() => {
        lastSyncAt = now().getTime();
        activeSync = null;
      });
    return activeSync;
  }

  /** A requested call HollrAI has not shown yet: dialling, then ringing, then given up on. */
  function pendingCall(started: StartedCall, parent: Parent): CallDetail {
    const startedAt = istDateTimeAfter(started.startedAt, 0);
    const ageSeconds = (now().getTime() - Date.parse(started.startedAt)) / 1000;
    const status =
      ageSeconds < RINGING_AFTER_SECONDS
        ? "queued"
        : mapStatus({
            rawStatus: "ringing",
            durationSeconds: 0,
            ageSeconds,
            maxLiveSeconds: (parent.maxCallMinutes + 2) * 60,
          });

    return {
      id: started.id,
      parentId: parent.id,
      type: started.type,
      direction: "outbound",
      status,
      startedAt,
      endedAt: isFinished(status) ? startedAt : null,
      durationSeconds: 0,
      languages: [],
      summary: null,
      longSummary: null,
      familyMessage: null,
      recordingUrl: null,
      transcript: [],
    };
  }

  async function realCalls(): Promise<CallDetail[]> {
    const [parent, startedCalls, conversations] = await Promise.all([
      repository.readParent(),
      repository.startedCalls(),
      repository.conversations(),
    ]);
    const requestedBy = new Map(
      startedCalls.flatMap((call) =>
        call.conversationId ? [[call.conversationId, call] as const] : [],
      ),
    );

    const answered = conversations
      .filter((conversation) => belongsTo(conversation, parent))
      .map((conversation) => {
        const requested = requestedBy.get(conversation.id);
        return mapConversation(conversation, {
          callId: requested?.id ?? `cal_${conversation.id}`,
          type: requested?.type ?? "daily_checkin",
          parent,
          now: now(),
        });
      });
    const pending = startedCalls
      .filter((call) => call.conversationId === null)
      .map((call) => pendingCall(call, parent));

    return [...pending, ...answered].sort(newestFirst);
  }

  /** Calls the dashboard shows: only finished ones. HollrAI gives no live status to show. */
  async function finishedRealCalls(): Promise<CallDetail[]> {
    return (await realCalls()).filter((call) => isFinished(call.status));
  }

  async function allCalls(): Promise<CallDetail[]> {
    const [real, seeded] = await Promise.all([finishedRealCalls(), repository.seedCalls()]);
    return [...real, ...seeded].sort(newestFirst);
  }

  return {
    async startCall(type) {
      if (!hollr) {
        throw new HttpError(
          "INTERNAL",
          "Calling is not set up. Add HOLLR_API_KEY and HOLLR_CAMPAIGN_ID to .env, then restart the API.",
        );
      }

      // Nothing here stops a call because another may be on: every request is sent to HollrAI.
      const parent = await repository.readParent();
      const metadata = await buildCallMetadata(repository, parent.id, type, now());
      await hollr.makeCall({ to: toE164(parent.phone), metadata });

      const started: StartedCall = {
        id: `cal_${randomUUID()}`,
        type,
        startedAt: now().toISOString(),
        conversationId: null,
      };
      await repository.addStartedCall(started, new Date(now().getTime() - KEEP_STARTED_CALLS_MS));
      lastSyncAt = 0;
      return { callId: started.id };
    },

    async list() {
      await sync();
      return (await allCalls()).map(toSummary);
    },

    async get(callId) {
      await sync();
      return (await allCalls()).find((call) => call.id === callId) ?? null;
    },

    async todayState() {
      await sync();
      const today = istDate(now());
      const [calls, parent] = await Promise.all([finishedRealCalls(), repository.readParent()]);
      const todays = calls.filter((call) => call.startedAt.startsWith(today));
      const nextCall = nextCallAt(parent.callTimes, now());

      const latest = todays[0];
      if (!latest) return null;
      return {
        status: latest.status === "completed" ? "done" : "missed",
        lastCallAt: latest.startedAt,
        nextCallAt: nextCall,
        durationSeconds: latest.status === "completed" ? latest.durationSeconds : null,
      };
    },
  };
}
