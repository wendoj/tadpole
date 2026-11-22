import { APPLY_PROMPT_STATES, SUBSCRIPTION_STATUSES } from "@tadpole/schema";
import { sql } from "drizzle-orm";
import { boolean, check, date, pgTable, primaryKey, smallint, text } from "drizzle-orm/pg-core";
import { user } from "./auth.ts";
import { inList, tstz, updatedAt } from "./helpers.ts";
import { jobs } from "./jobs.ts";

// 3 CV uploads per IP per day (M2 spec §3.2). ip_hash is HMAC(ip, daily key); raw IPs are never stored.
export const uploadLimits = pgTable(
  "upload_limits",
  {
    day: date("day").notNull(),
    ipHash: text("ip_hash").notNull(),
    count: smallint("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.day, t.ipHash] }), check("upload_limits_count_ck", sql`${t.count} >= 0`)],
);

export const applyClicks = pgTable(
  "apply_clicks",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    clickedAt: tstz("clicked_at").notNull().defaultNow(),
    promptState: text("prompt_state", { enum: APPLY_PROMPT_STATES }).notNull().default("pending"),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.jobId] }),
    check("apply_clicks_state_ck", inList(t.promptState, APPLY_PROMPT_STATES)),
  ],
);

export const subscriptions = pgTable(
  "subscriptions",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => user.id, { onDelete: "cascade" }),
    stripeCustomerId: text("stripe_customer_id").notNull().unique(),
    stripeSubscriptionId: text("stripe_subscription_id").unique(),
    status: text("status", { enum: SUBSCRIPTION_STATUSES }).notNull(),
    trialEnd: tstz("trial_end"),
    currentPeriodEnd: tstz("current_period_end"),
    cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
    updatedAt: updatedAt(),
  },
  (t) => [check("subscriptions_status_ck", inList(t.status, SUBSCRIPTION_STATUSES))],
);

export const stripeEvents = pgTable("stripe_events", {
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  receivedAt: tstz("received_at").notNull().defaultNow(),
});
