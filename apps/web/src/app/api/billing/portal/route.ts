import { currentUser } from "@/lib/auth";
import { stripe } from "@/lib/billing";
import { getDb } from "@/lib/server";

export const dynamic = "force-dynamic";

/** One click from Settings to Stripe's portal, where cancelling takes one more (M2 spec §4.2). */
export async function POST() {
  const user = await currentUser();
  if (!user || user.isAnonymous) return Response.json({ error: "needs_account" }, { status: 401 });
  const { rows } = await getDb().$client.query(
    "SELECT stripe_customer_id FROM subscriptions WHERE user_id = $1",
    [user.id],
  );
  if (!rows[0]) return Response.json({ error: "no_subscription" }, { status: 404 });
  const base = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const portal = await stripe().billingPortal.sessions.create({
    customer: rows[0].stripe_customer_id,
    return_url: `${base}/settings`,
  });
  return Response.json({ url: portal.url });
}
