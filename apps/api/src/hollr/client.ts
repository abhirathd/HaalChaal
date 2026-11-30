import { z } from "zod";
import type { HollrConfig } from "../config";
import { HttpError } from "../lib/http-error";
import { maskPhone } from "../lib/mask-phone";

const REQUEST_TIMEOUT_MS = 15_000;
const CONVERSATIONS_PER_SYNC = 20;

/**
 * The conversation fields we read. HollrAI's docs leave most values unspecified (status words,
 * message shape), so everything but the id is optional and the mapper copes with what is missing.
 */
export const HollrConversation = z.looseObject({
  id: z.string(),
  toNumber: z.string().nullish(),
  fromNumber: z.string().nullish(),
  direction: z.string().nullish(),
  status: z.string().nullish(),
  duration: z.number().nullish(),
  aiSummary: z.string().nullish(),
  recordingUrl: z.string().nullish(),
  messages: z.array(z.unknown()).nullish(),
  createdAt: z.string().nullish(),
});
export type HollrConversation = z.infer<typeof HollrConversation>;

export interface HollrClient {
  /** Starts one outbound call from the campaign's agent. Hollr returns no call id to keep. */
  makeCall(input: { to: string; metadata: Record<string, string> }): Promise<void>;
  /** The campaign's conversations, newest first. */
  listConversations(): Promise<HollrConversation[]>;
}

interface ClientOptions extends HollrConfig {
  fetchImpl?: typeof fetch;
}

/** A short, single-line copy of a response for the log. */
const brief = (value: unknown): string => JSON.stringify(value)?.slice(0, 500) ?? "no body";

/** HollrAI's two kinds of failure, told apart so the dashboard says what to do next. */
function toHttpError(status: number, payload: unknown): HttpError {
  const reason =
    typeof payload === "object" && payload !== null && "message" in payload
      ? String(payload.message)
      : "no reason given";

  if (status === 400)
    return new HttpError("BAD_REQUEST", `HollrAI did not accept the call: ${reason}`);
  // Not UNAUTHORIZED: the dashboard would read that as the family member's own session ending.
  if (status === 401 || status === 403) {
    return new HttpError("INTERNAL", "HollrAI rejected the API key. Check HOLLR_API_KEY.");
  }
  if (status === 404) {
    return new HttpError(
      "INTERNAL",
      "HollrAI could not find the campaign. Check HOLLR_CAMPAIGN_ID.",
    );
  }
  if (status === 429) {
    return new HttpError(
      "CONFLICT",
      "HollrAI is at its call or request limit. Wait a minute and try again.",
    );
  }
  return new HttpError("INTERNAL", "HollrAI had a problem. Try again in a moment.");
}

export function createHollrClient({
  apiKey,
  campaignId,
  baseUrl,
  fetchImpl = fetch,
}: ClientOptions): HollrClient {
  async function post(path: string, body: unknown): Promise<unknown> {
    let response: Response;
    try {
      response = await fetchImpl(`${baseUrl}${path}`, {
        method: "POST",
        headers: { "hollr-api-key": apiKey, "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      console.error(`[hollr] could not reach HollrAI at ${baseUrl}${path}`, error);
      throw new HttpError(
        "INTERNAL",
        "Could not reach HollrAI. Check the internet connection and try again.",
      );
    }

    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      // The dashboard gets a plain sentence; what HollrAI really said belongs in this log.
      console.error(`[hollr] POST ${path} answered ${response.status}: ${brief(payload)}`);
      throw toHttpError(response.status, payload);
    }
    return payload;
  }

  return {
    async makeCall({ to, metadata }) {
      console.info(`[hollr] asking HollrAI to call ${maskPhone(to)} on campaign ${campaignId}`);
      const payload = await post("/v1/call/make-call", {
        campaign_id: campaignId,
        to,
        metadata,
        // A call the family asks for, or one on their schedule, must not wait for HollrAI's hours.
        ignore_calling_hours: true,
      });
      console.info(`[hollr] HollrAI accepted the call: ${brief(payload)}`);
    },

    async listConversations() {
      const payload = await post(
        `/v1/conversation/conversations/campaign?limit=${CONVERSATIONS_PER_SYNC}&sortOrder=desc`,
        { campaignId },
      );
      const { data } = z.object({ data: z.array(z.unknown()) }).parse(payload);
      // One malformed record must not hide the rest.
      return data.flatMap((item) => {
        const parsed = HollrConversation.safeParse(item);
        return parsed.success ? [parsed.data] : [];
      });
    },
  };
}
