import { PGlite } from "@electric-sql/pglite";
import type { Db, Row } from "./db";
import { TABLE_NAMES } from "./schema";

/**
 * A real Postgres engine inside the test process, so tests run the same SQL as Supabase
 * without a server or an account. Call `reset` before each test, then `openRepository`.
 */
export function createTestDatabase() {
  const engine = new PGlite();
  const db: Db = {
    query: async (text, params = []) => (await engine.query<Row>(text, [...params])).rows,
    close: () => engine.close(),
  };

  return {
    db,
    /** Resolves once the engine has started, which takes several seconds the first time. */
    ready: engine.waitReady,
    /** Drops every table so the next `openRepository` starts from nothing. */
    reset: async () => {
      await db.query(`drop table if exists ${TABLE_NAMES.join(", ")} cascade`);
    },
  };
}
