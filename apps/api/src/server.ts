import { serve } from "@hono/node-server";
import { createApp } from "./app";

const port = Number(process.env.PORT ?? 8787);
const app = createApp({ webOrigin: process.env.WEB_ORIGIN });

serve({ fetch: app.fetch, port }, (info) => {
  console.info(`HaalChaal API listening on http://localhost:${info.port}/api`);
});
