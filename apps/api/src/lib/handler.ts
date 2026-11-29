import type { EndpointId, ParsedRequestOf, ResponseOf } from "@haalchaal/contracts";

/** Per-request context passed to every handler. Extend it when auth arrives. */
export interface HandlerContext {
  now: Date;
}

export type Handler<Id extends EndpointId> = (
  request: ParsedRequestOf<Id>,
  context: HandlerContext,
) => ResponseOf<Id> | Promise<ResponseOf<Id>>;

/**
 * Implemented endpoints. An id that is missing here answers 501 NOT_IMPLEMENTED,
 * and the web app (in auto mode) serves its mock for it instead.
 */
export type HandlerMap = { [Id in EndpointId]?: Handler<Id> };
