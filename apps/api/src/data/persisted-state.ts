import { CallType, type UpdateParentBody } from "@haalchaal/contracts";
import { z } from "zod";
import type { HollrConversation } from "../hollr/client";

export const StartedCall = z.object({
  id: z.string(),
  type: CallType,
  /** The instant the call was requested. */
  startedAt: z.iso.datetime({ offset: true }),
  /** HollrAI's conversation for this call, once it shows up in the campaign's list. */
  conversationId: z.string().nullable(),
});
export type StartedCall = z.infer<typeof StartedCall>;

/** Everything that must survive an API restart. */
export interface PersistedState {
  /** Settings edits laid over the demo parent. */
  parentPatch: UpdateParentBody;
  startedCalls: StartedCall[];
  /** Schedule slots already dialled, like "2026-11-30T08:00", so a restart never repeats one. */
  firedSlots: string[];
  /** HollrAI's conversations as last read, kept whole so they can be mapped again later. */
  conversations: HollrConversation[];
}

export const emptyState = (): PersistedState => ({
  parentPatch: {},
  startedCalls: [],
  firedSlots: [],
  conversations: [],
});

/** Where the state lives between restarts. The store keeps a copy in memory and writes through. */
export interface Persistence {
  load(parentId: string): Promise<PersistedState>;
  saveParentPatch(parentId: string, patch: UpdateParentBody): Promise<void>;
  /** Saves a requested call and forgets requests started before `keepAfter`. */
  addStartedCall(call: StartedCall, keepAfter: Date): Promise<void>;
  linkConversation(callId: string, conversationId: string): Promise<void>;
  saveConversations(conversations: readonly HollrConversation[]): Promise<void>;
  addFiredSlot(slot: string): Promise<void>;
}

/** Keeps nothing: for tests, and for running the API with no database configured. */
export function createMemoryPersistence(): Persistence {
  return {
    load: async () => emptyState(),
    saveParentPatch: async () => undefined,
    addStartedCall: async () => undefined,
    linkConversation: async () => undefined,
    saveConversations: async () => undefined,
    addFiredSlot: async () => undefined,
  };
}
