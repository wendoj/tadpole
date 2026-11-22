import type { Pool, PoolClient } from "pg";
import Stripe from "stripe";

export const TRIAL_DAYS = 7;
export const ASSIST_STATUSES = new Set(["trialing", "active"]);

let client: Stripe | undefined;
export function stripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  client ??= new Stripe(key);
  return client;
}

/** Spec M2 §4.3: Assist is available while a subscription is trialing or active, and never otherwise. */
export async function hasAssist(pg: Pool | PoolClient, userId: string): Promise<boolean> {
  const { rows } = await pg.query("SELECT status FROM subscriptions WHERE user_id = $1", [userId]);
  return ASSIST_STATUSES.has(rows[0]?.status);
}

type Sub = Stripe.Subscription;

const toDate = (s: number | null | undefined) => (s ? new Date(s * 1000) : null);

function periodEnd(sub: Sub): Date | null {
  const fromItem = sub.items?.data?.[0]?.current_period_end;
  const legacy = (sub as Sub & { current_period_end?: number }).current_period_end;
  return toDate(fromItem ?? legacy);
}

export type TrialEndingEmail = { email: string; trialEnd: Date };

/**
 * Applies one webhook event. Each event id is recorded first, so a redelivered event changes
 * nothing (Stripe retries deliveries). Returns a reminder to send for trial_will_end.
 */
export async function applyStripeEvent(
  pg: PoolClient,
  event: Stripe.Event,
): Promise<TrialEndingEmail | null> {
  await pg.query("BEGIN");
  try {
    const { rowCount } = await pg.query(
      "INSERT INTO stripe_events (id, type) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [event.id, event.type],
    );
    if (!rowCount) {
      await pg.query("COMMIT");
      return null;
    }
    let reminder: TrialEndingEmail | null = null;
    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
      case "customer.subscription.trial_will_end": {
        const sub = event.data.object as Sub;
        const customer = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
        const { rows } = await pg.query(
          `UPDATE subscriptions SET stripe_subscription_id = $2, status = $3, trial_end = $4, current_period_end = $5,
             cancel_at_period_end = $6, updated_at = now()
           WHERE stripe_customer_id = $1
           RETURNING user_id`,
          [customer, sub.id, sub.status, toDate(sub.trial_end), periodEnd(sub), sub.cancel_at_period_end],
        );
        if (event.type === "customer.subscription.trial_will_end" && rows[0] && sub.trial_end) {
          const u = await pg.query(`SELECT email FROM "user" WHERE id = $1`, [rows[0].user_id]);
          if (u.rows[0]) reminder = { email: u.rows[0].email, trialEnd: new Date(sub.trial_end * 1000) };
        }
        break;
      }
    }
    await pg.query("COMMIT");
    return reminder;
  } catch (err) {
    await pg.query("ROLLBACK");
    throw err;
  }
}

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  timeZone: "Europe/London",
});

export function trialEndingEmail(r: TrialEndingEmail, price: string) {
  return {
    to: r.email,
    subject: "Your tadpole Assist trial ends soon",
    text:
      `Your free Assist trial ends on ${dateFmt.format(r.trialEnd)}. After that it's ${price} a month, charged to the card you added.\n\n` +
      "To cancel, go to Settings and choose Manage billing. It takes one click, and Assist keeps working until the trial ends.\n\n" +
      "https://tadpole.work/settings",
  };
}
