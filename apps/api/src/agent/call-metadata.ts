import type { CallType } from "@haalchaal/contracts";
import { nextCallAt } from "../calls/schedule";
import type { Repository } from "../data/repository";
import { buildAgentContext } from "./agent-context";
import { buildCallBrief } from "./call-brief";

/** About how long a check-in should run, however long the parent's limit is. */
const AIM_MINUTES = 6;

/**
 * What HollrAI is told about one call, sent as the call's `metadata`: the CALL BRIEF written for
 * this parent at this moment, with which parent and which kind of call it is, and `name`: what
 * the agent calls her, as stored in her profile ("address them as"). The master prompt stays the
 * same for everyone; this is the part that changes.
 */
export async function buildCallMetadata(
  repository: Repository,
  parentId: string,
  callType: CallType,
  now: Date,
): Promise<Record<string, string>> {
  const [parent, context] = await Promise.all([
    repository.readParent(),
    buildAgentContext(repository, parentId, callType, now),
  ]);
  const nextCall = nextCallAt(parent.callTimes, now);

  const brief = buildCallBrief(context, {
    hasTools: false,
    maxCallMinutes: Math.min(AIM_MINUTES, parent.maxCallMinutes),
    nextCallTime: nextCall?.slice(11, 16) ?? null,
  });

  return { parentId: parent.id, callType, name: context.parent.addressAs, brief };
}
