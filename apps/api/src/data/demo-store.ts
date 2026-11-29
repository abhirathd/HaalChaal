import { createSunitaFixtures, type SunitaFixtures } from "@haalchaal/contracts/fixtures";

/**
 * In-memory demo data so the API runs before Postgres exists.
 * The api lane replaces this with a real repository (spec §16); handlers keep their signatures.
 */
export interface DemoStore {
  fixtures: SunitaFixtures;
}

export function createDemoStore(now = new Date()): DemoStore {
  return { fixtures: createSunitaFixtures(now) };
}
