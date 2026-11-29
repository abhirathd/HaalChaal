/**
 * Prints every endpoint and whether the API has built it.
 * Run from the repo root: pnpm contracts:status
 */
import { endpointIds, endpoints } from "@haalchaal/contracts";
import { createDemoStore } from "../src/data/demo-store";
import { createHandlers } from "../src/handlers";

const handlers = createHandlers(createDemoStore());

const rows = endpointIds.map((id) => {
  const endpoint = endpoints[id];
  return {
    endpoint: id,
    route: `${endpoint.method} /api${endpoint.path}`,
    owner: endpoint.owner,
    "asked by": endpoint.requestedBy,
    status: handlers[id] ? "built" : "mocked only",
  };
});

console.table(rows);

const pending = rows.filter((row) => row.status !== "built");
console.info(`\n${rows.length - pending.length} of ${rows.length} endpoints built.`);
for (const owner of ["api", "voice"] as const) {
  const mine = pending.filter((row) => row.owner === owner).map((row) => row.endpoint);
  if (mine.length > 0) console.info(`Waiting on ${owner}: ${mine.join(", ")}`);
}
