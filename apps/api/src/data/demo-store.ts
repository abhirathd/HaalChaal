import type { Parent, UpdateParentBody } from "@haalchaal/contracts";
import {
  createSunitaFixtures,
  SUNITA_ID,
  type SunitaFixtures,
} from "@haalchaal/contracts/fixtures";
import type { HollrConversation } from "../hollr/client";
import {
  createMemoryPersistence,
  emptyState,
  type PersistedState,
  type Persistence,
  type StartedCall,
} from "./persisted-state";

/** The newest conversations kept in memory. */
const MAX_CONVERSATIONS = 200;

/**
 * Demo data until the full data model (spec §16) exists: the Sunita fixtures, plus what must
 * survive a restart (calls requested, conversations read from HollrAI, schedule slots fired,
 * Settings edits). Reads come from memory; every change is also written to the database.
 * The api lane grows this into a real repository; handlers keep their signatures.
 */
export interface DemoStore {
  fixtures: SunitaFixtures;
  /** Her profile with the demo phone number and any Settings edits applied. */
  readParent(): Parent;
  updateParent(patch: UpdateParentBody): Promise<Parent>;
  startedCalls(): readonly StartedCall[];
  addStartedCall(call: StartedCall, keepAfter: Date): Promise<void>;
  /** `claims` maps a requested call's id to the HollrAI conversation that is it. */
  linkConversations(claims: ReadonlyMap<string, string>): Promise<void>;
  conversations(): readonly HollrConversation[];
  saveConversations(fresh: readonly HollrConversation[]): Promise<void>;
  firedSlots(): readonly string[];
  markSlotFired(slot: string): Promise<void>;
}

interface DemoStoreOptions {
  now?: Date;
  parentPhone?: string | null;
  persistence?: Persistence;
  /** What `persistence.load` returned; empty when there is nothing saved. */
  state?: PersistedState;
}

const newestFirst = (a: HollrConversation, b: HollrConversation) =>
  (b.createdAt ?? "").localeCompare(a.createdAt ?? "");

export function createDemoStore({
  now = new Date(),
  parentPhone = null,
  persistence = createMemoryPersistence(),
  state = emptyState(),
}: DemoStoreOptions = {}): DemoStore {
  const fixtures = createSunitaFixtures(now);

  /**
   * A database hiccup must not stop a live call from being followed, so a failed save is logged
   * and the in-memory copy carries on. The change is lost only if the API restarts before the
   * next successful save.
   */
  async function writeThrough(save: () => Promise<void>, what: string) {
    try {
      await save();
    } catch (error) {
      console.error(`[store] could not save ${what} to the database`, error);
    }
  }

  const readParent = (): Parent => ({
    ...fixtures.parent,
    ...(parentPhone ? { phone: parentPhone } : {}),
    ...state.parentPatch,
  });

  return {
    fixtures,
    readParent,

    async updateParent(patch) {
      state.parentPatch = { ...state.parentPatch, ...patch };
      await writeThrough(
        () => persistence.saveParentPatch(SUNITA_ID, state.parentPatch),
        "the Settings change",
      );
      return readParent();
    },

    startedCalls: () => state.startedCalls,

    async addStartedCall(call, keepAfter) {
      state.startedCalls = [
        call,
        ...state.startedCalls.filter((kept) => Date.parse(kept.startedAt) > keepAfter.getTime()),
      ];
      await writeThrough(() => persistence.addStartedCall(call, keepAfter), "the new call");
    },

    async linkConversations(claims) {
      for (const started of state.startedCalls) {
        started.conversationId = claims.get(started.id) ?? started.conversationId;
      }
      await Promise.all(
        [...claims].map(([callId, conversationId]) =>
          writeThrough(() => persistence.linkConversation(callId, conversationId), "a call's link"),
        ),
      );
    },

    conversations: () => state.conversations,

    async saveConversations(fresh) {
      const byId = new Map(
        state.conversations.map((conversation) => [conversation.id, conversation]),
      );
      for (const conversation of fresh) byId.set(conversation.id, conversation);
      state.conversations = [...byId.values()].sort(newestFirst).slice(0, MAX_CONVERSATIONS);
      await writeThrough(() => persistence.saveConversations(fresh), "the conversations");
    },

    firedSlots: () => state.firedSlots,

    async markSlotFired(slot) {
      // Only today's slots matter, so the list does not grow.
      const day = slot.slice(0, 10);
      state.firedSlots = [...state.firedSlots.filter((fired) => fired.startsWith(day)), slot];
      await writeThrough(() => persistence.addFiredSlot(slot), "a fired call time");
    },
  };
}

/** Starts from what the database already holds, so a restart carries on where it stopped. */
export async function loadDemoStore(
  options: Omit<DemoStoreOptions, "state"> & { persistence: Persistence },
): Promise<DemoStore> {
  const state = await options.persistence.load(SUNITA_ID);
  return createDemoStore({ ...options, state });
}
