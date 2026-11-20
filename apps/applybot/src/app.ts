import { timingSafeEqual } from "node:crypto";
import { ApplyRequest, InspectRequest } from "@tadpole/schema";
import { Hono } from "hono";
import type { Adapter } from "./adapters/adapter.ts";

const bearerMatches = (header: string | undefined, token: string) => {
  const got = Buffer.from(header ?? "");
  const want = Buffer.from(`Bearer ${token}`);
  return got.length === want.length && timingSafeEqual(got, want);
};

/** Internal-only HTTP API (spec §8.3). Adapters do the browser work. */
export function createApp(opts: { token: string; adapters: Adapter[] }) {
  const app = new Hono();

  app.get("/healthz", (c) => c.json({ ok: true }));

  app.use("/inspect", async (c, next) =>
    bearerMatches(c.req.header("authorization"), opts.token)
      ? next()
      : c.json({ error: "unauthorized" }, 401),
  );
  app.use("/apply", async (c, next) =>
    bearerMatches(c.req.header("authorization"), opts.token)
      ? next()
      : c.json({ error: "unauthorized" }, 401),
  );

  const pick = (url: string) => opts.adapters.find((a) => a.matches(new URL(url)));

  app.post("/inspect", async (c) => {
    const body = InspectRequest.safeParse(await c.req.json().catch(() => null));
    if (!body.success) return c.json({ error: "invalid request", issues: body.error.issues }, 400);
    const adapter = pick(body.data.applyUrl);
    if (!adapter) return c.json({ error: "no adapter for this URL" }, 422);
    return c.json(await adapter.inspect(body.data.applyUrl));
  });

  app.post("/apply", async (c) => {
    const body = ApplyRequest.safeParse(await c.req.json().catch(() => null));
    if (!body.success) return c.json({ error: "invalid request", issues: body.error.issues }, 400);
    const adapter = pick(body.data.applyUrl);
    if (!adapter) {
      return c.json({
        status: "needs_human",
        reason: "unsupported application form",
        screenshotKeys: [],
        unansweredFields: [],
      });
    }
    return c.json(await adapter.apply(body.data));
  });

  return app;
}
