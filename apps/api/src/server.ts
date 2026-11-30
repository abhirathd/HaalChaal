import { serve } from "@hono/node-server";
import { createApp } from "./app";
import { createCallService } from "./calls/call-service";
import { createCallScheduler } from "./calls/scheduler";
import { readConfig } from "./config";
import { connectPostgres } from "./data/db";
import { loadDemoStore } from "./data/demo-store";
import { createMemoryPersistence } from "./data/persisted-state";
import { openPostgresPersistence } from "./data/postgres-persistence";
import { createHollrClient } from "./hollr/client";

const port = Number(process.env.PORT ?? 8787);
const config = readConfig();

/** Fails at start-up, with what to check, rather than on the first call of the demo. */
async function openPersistence() {
  if (!config.databaseUrl) {
    console.warn("[store] DATABASE_URL is not set: data is kept in memory and lost on restart");
    return createMemoryPersistence();
  }
  try {
    return await openPostgresPersistence(connectPostgres(config.databaseUrl));
  } catch (error) {
    console.error(
      "[store] could not open the database. Check DATABASE_URL: for Supabase use the Session pooler string (Project > Connect) with the password filled in.",
      error,
    );
    process.exit(1);
  }
}

const store = await loadDemoStore({
  persistence: await openPersistence(),
  parentPhone: config.demoParentPhone,
});
const hollr = config.hollr ? createHollrClient(config.hollr) : null;
const calls = createCallService({ store, hollr });
const app = createApp({ store, calls, webOrigin: process.env.WEB_ORIGIN });

serve({ fetch: app.fetch, port }, (info) => {
  console.info(`HaalChaal API listening on http://localhost:${info.port}/api`);
});

if (!hollr) {
  console.warn("[calls] HOLLR_API_KEY or HOLLR_CAMPAIGN_ID is missing: calling is switched off");
} else if (config.isSchedulerEnabled) {
  createCallScheduler({ store, calls }).start();
}
