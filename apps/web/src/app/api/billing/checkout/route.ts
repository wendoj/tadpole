import { currentUser } from "@/lib/auth";
import { stripe, TRIAL_DAYS } from "@/lib/billing";
import { getDb } from "@/lib/server";

export const dynamic = "force-dynamic";

/** Starts the 7-day Assist trial, which needs a card (M2 spec §4.2). Called from "Write my cover letter". */
export async function POST() {
  const user = await currentUser();
  if (!user || user.isAnonymous) return Response.json({ error: "needs_account" }, { status: 401 });
  const price = process.env.STRIPE_PRICE_ASSIST_MONTHLY;
  if (!price) return Response.json({ error: "billing_not_configured" }, { status: 503 });

  const pg = getDb().$client;
  const { rows } = await pg.query("SELECT stripe_customer_id, status FROM subscriptions WHERE user_id = $1", [
    user.id,
  ]);
  if (rows[0] && ["trialing", "active", "past_due"].includes(rows[0].status)) {
    return Response.json({ error: "already_subscribed" }, { status: 409 });
  }
  let customer: string = rows[0]?.stripe_customer_id;
  if (!customer) {
    customer = (await stripe().customers.create({ email: user.email, metadata: { userId: user.id } })).id;
    await pg.query(
      `INSERT INTO subscriptions (user_id, stripe_customer_id, status) VALUES ($1, $2, 'incomplete')
       ON CONFLICT (user_id) DO NOTHING`,
      [user.id, customer],
    );
  }
  const base = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const hadTrial = Boolean(rows[0]);
  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    customer,
    line_items: [{ price, quantity: 1 }],
    payment_method_collection: "always",
    subscription_data: hadTrial ? {} : { trial_period_days: TRIAL_DAYS },
    success_url: `${base}/matches?assist=started`,
    cancel_url: `${base}/matches`,
    client_reference_id: user.id,
  });
  return Response.json({ url: session.url });
}
