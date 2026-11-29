import type { MockDatabase } from "../db/database";
import { agentResolvers } from "./agent";
import { alertResolvers } from "./alerts";
import { authResolvers } from "./auth";
import { callResolvers } from "./calls";
import { careResolvers } from "./care";
import { orderResolvers } from "./orders";
import { parentResolvers } from "./parents";
import { todayResolvers } from "./today";
import type { MockResolvers } from "./types";

export type { MockResolver, MockResolvers } from "./types";

/** Every mock, reading and writing one shared database so a write changes the next read. */
export function createMockResolvers(db: MockDatabase): MockResolvers {
  return {
    ...authResolvers(db),
    ...parentResolvers(db),
    ...todayResolvers(db),
    ...alertResolvers(db),
    ...orderResolvers(db),
    ...callResolvers(db),
    ...careResolvers(db),
    ...agentResolvers(db),
  };
}
