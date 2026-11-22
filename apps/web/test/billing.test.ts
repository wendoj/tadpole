import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";
import type Stripe from "stripe";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyStripeEvent, hasAssist, trialEndingEmail } from "../src/lib/billing.ts";

const base = process.env.TEST_DATABASE_URL ?? "postgres://tadpole:tadpole@localhost:5433/tadpole_test";
const url = (() => {
  const u = new URL(base);
  u.pathname = `${u.pathname}_web`;
  return u.toString();
})();
let pool: pg.Pool;

beforeAll(async () => {
  const admin = new pg.Client({ connectionString: base });
  await admin.connect();
  const name = new URL(url).pathname.slice(1);
  if (!(await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [name])).rowCount) {
    await admin.query(`CREATE DATABASE "${name}"`);
  }
  await admin.end();
  pool = new pg.Pool({ connectionString: url });
  await pool.query("DROP SCHEMA IF EXISTS public, drizzle CASCADE; CREATE SCHEMA public;");
  const folder = join(
    dirname(createRequire(import.meta.url).resolve("@tadpole/db/package.json")),
    "migrations",
  );
  await migrate(drizzle(pool), { migrationsFolder: folder });
  await pool.query(`INSERT INTO "user" (id, name, email) VALUES ('u1', 'S', 's@x.com')`);
  await pool.query(
    `INSERT INTO subscriptions (user_id, stripe_customer_id, status) VALUES ('u1', 'cus_1', 'incomplete')`,
  );
});
afterAll(() => pool?.end());

const subEvent = (id: string, type: string, status: string, trialEnd: number | null = null) =>
  ({
    id,
    type,
    data: {
      object: {
        id: "sub_1",
        customer: "cus_1",
        status,
        trial_end: trialEnd,
        cancel_at_period_end: false,
        items: { data: [{ current_period_end: 1_900_000_000 }] },
      },
    },
  }) as unknown as Stripe.Event;

const apply = async (e: Stripe.Event) => {
  const c = await pool.connect();
  try {
    return await applyStripeEvent(c, e);
  } finally {
    c.release();
  }
};

describe("stripe webhook", () => {
  it("turns Assist on for a trial and off when cancelled", async () => {
    await apply(subEvent("evt_1", "customer.subscription.created", "trialing", 1_800_000_000));
    expect(await hasAssist(pool, "u1")).toBe(true);
    for (const status of ["past_due", "unpaid", "canceled"]) {
      await apply(subEvent(`evt_${status}`, "customer.subscription.updated", status));
      expect(await hasAssist(pool, "u1"), status).toBe(false);
    }
    await apply(subEvent("evt_active", "customer.subscription.updated", "active"));
    expect(await hasAssist(pool, "u1")).toBe(true);
  });

  it("ignores a redelivered event", async () => {
    await apply(subEvent("evt_dup", "customer.subscription.updated", "canceled"));
    await apply(subEvent("evt_active2", "customer.subscription.updated", "active"));
    await apply(subEvent("evt_dup", "customer.subscription.updated", "canceled"));
    expect(await hasAssist(pool, "u1")).toBe(true);
  });

  it("returns a reminder for trial_will_end with the end date and the price", async () => {
    const r = await apply(
      subEvent("evt_end", "customer.subscription.trial_will_end", "trialing", 1_800_000_000),
    );
    expect(r?.email).toBe("s@x.com");
    const mail = trialEndingEmail(r as NonNullable<typeof r>, "£6");
    expect(mail.text).toContain("£6 a month");
    expect(mail.text).toMatch(/cancel/i);
  });
});
