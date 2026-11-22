import { applyStripeEvent, stripe, trialEndingEmail } from "@/lib/billing";
import { sendEmail } from "@/lib/email";
import { getDb } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret || !signature) return new Response("Not configured", { status: 400 });
  const body = await req.text();
  let event: ReturnType<ReturnType<typeof stripe>["webhooks"]["constructEvent"]>;
  try {
    event = await stripe().webhooks.constructEventAsync(body, signature, secret);
  } catch {
    return new Response("Bad signature", { status: 400 });
  }
  const pg = await getDb().$client.connect();
  try {
    const reminder = await applyStripeEvent(pg, event);
    if (reminder) await sendEmail(trialEndingEmail(reminder, process.env.ASSIST_PRICE_LABEL ?? "£6"));
  } finally {
    pg.release();
  }
  return Response.json({ received: true });
}
