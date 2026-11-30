import { serve } from "@hono/node-server";
import { createApp } from "./app";
import { createCallService } from "./calls/call-service";
import { createCallScheduler } from "./calls/scheduler";
import { readConfig } from "./config";
import { connectPostgres } from "./data/db";
import { openRepository } from "./data/repository";
import { createHollrClient } from "./hollr/client";

const port = Number(process.env.PORT ?? 8787);
const config = readConfig();

/** Stops at start-up, with what to check, rather than failing on the first call of the demo. */
async function openDatabase() {
  if (!config.databaseUrl) {
    console.error(
      "[store] DATABASE_URL is not set. Add your Supabase Session pooler string to .env, then restart the API.",
    );
    process.exit(1);
  }
  try {
    const repository = await openRepository(connectPostgres(config.databaseUrl), {
      parentPhone: config.demoParentPhone,
    });
    console.info("[store] connected to the database; the tables are ready");
    return repository;
  } catch (error) {
    console.error(
      "[store] could not open the database. Check DATABASE_URL: for Supabase use the Session pooler string (Project > Connect) with the password filled in.",
      error,
    );
    process.exit(1);
  }
}

const repository = await openDatabase();
const hollr = config.hollr ? createHollrClient(config.hollr) : null;
const calls = createCallService({ repository, hollr });
const app = createApp({ repository, calls, webOrigin: process.env.WEB_ORIGIN });

serve({ fetch: app.fetch, port }, (info) => {
  console.info(`HaalChaal API listening on http://localhost:${info.port}/api`);
});

if (!hollr) {
  console.warn("[calls] HOLLR_API_KEY or HOLLR_CAMPAIGN_ID is missing: calling is switched off");
} else if (config.isSchedulerEnabled) {
  createCallScheduler({ repository, calls }).start();
}
