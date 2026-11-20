import { serve } from "@hono/node-server";
import { greenhouse } from "./adapters/greenhouse.ts";
import { createApp } from "./app.ts";

const token = process.env.APPLYBOT_TOKEN;
if (!token || token.length < 16) throw new Error("APPLYBOT_TOKEN must be at least 16 characters");

const port = Number(process.env.APPLYBOT_PORT ?? 8082);
const server = serve({ fetch: createApp({ token, adapters: [greenhouse] }).fetch, port }, () =>
  console.log(`applybot listening on :${port}`),
);

for (const sig of ["SIGINT", "SIGTERM"] as const) {
  process.on(sig, () => server.close(() => process.exit(0)));
}
