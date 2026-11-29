import type { EndpointId, ParsedRequestOf, ResponseOf } from "@haalchaal/contracts";
import type { MockContext } from "../db/database";

export type MockResolver<Id extends EndpointId> = (
  request: ParsedRequestOf<Id>,
  context: MockContext,
) => ResponseOf<Id>;

/**
 * A mock for EVERY endpoint in the contract. TypeScript fails the build if one is missing,
 * so the web lane can never call an endpoint that has no mock and no server.
 */
export type MockResolvers = { [Id in EndpointId]: MockResolver<Id> };
