import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/app-shell";
import { AlertsToggle } from "@/components/app/match-actions";
import { BillingButton, DeleteAccount } from "@/components/app/settings-actions";
import { Heading, Meta, Panel, Text } from "@/components/ui";
import { currentUser } from "@/lib/auth";
import { getProfile } from "@/lib/data";
import { getDb } from "@/lib/server";

export const metadata = { title: "Settings · tadpole" };
export const dynamic = "force-dynamic";

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  timeZone: "Europe/London",
});

export default async function SettingsPage() {
  const user = await currentUser();
  if (!user) redirect("/start");
  const [profile, sub] = await Promise.all([
    getProfile(user.id),
    getDb()
      .$client.query("SELECT status, trial_end, cancel_at_period_end FROM subscriptions WHERE user_id = $1", [
        user.id,
      ])
      .then(
        (r) =>
          r.rows[0] as { status: string; trial_end: Date | null; cancel_at_period_end: boolean } | undefined,
      ),
  ]);
  const section = "flex flex-col gap-3 border-b border-line p-5 last:border-b-0";

  return (
    <AppShell current="settings" account={user}>
      <main className="mx-auto max-w-2xl px-4 py-8 md:px-8 md:py-12">
        <Heading as="h1" size="title">
          Settings
        </Heading>
        <Panel className="mt-6">
          <section className={section}>
            <Heading as="h2" size="heading">
              Account
            </Heading>
            <Text tone="subtle">
              {user.isAnonymous
                ? "You haven't created an account. Your CV and matches are deleted 7 days after you uploaded them."
                : `Signed in as ${user.email}.`}
            </Text>
          </section>

          {profile && !user.isAnonymous && (
            <section className={section}>
              <Heading as="h2" size="heading">
                Alerts
              </Heading>
              <Text tone="subtle">An email when a new role fits you, and reminders before deadlines.</Text>
              <div>
                <AlertsToggle on={profile.alerts} />
              </div>
            </section>
          )}

          {!user.isAnonymous && (
            <section className={section}>
              <Heading as="h2" size="heading">
                Assist
              </Heading>
              {sub && ["trialing", "active", "past_due"].includes(sub.status) ? (
                <>
                  <Text tone="subtle">
                    {sub.status === "trialing" && sub.trial_end
                      ? `Trial ends ${dateFmt.format(sub.trial_end)}. Cancel any time.`
                      : sub.cancel_at_period_end
                        ? "Cancelled. Assist works until the end of this period."
                        : sub.status === "past_due"
                          ? "Your last payment didn't go through. Update your card to keep Assist."
                          : "Active."}
                  </Text>
                  <div>
                    <BillingButton kind="portal" />
                  </div>
                </>
              ) : (
                <Text tone="subtle">Grounded cover letters and answers for each role. Coming soon.</Text>
              )}
            </section>
          )}

          <section className={section}>
            <Heading as="h2" size="heading">
              Your data
            </Heading>
            <Text tone="subtle">Download everything we hold about you, including your CV.</Text>
            <div>
              <a href="/api/me/export" className="text-label font-medium text-fg-link">
                Download my data
              </a>
            </div>
            <Meta tone="faint">
              Deleting your account removes your CV, profile, matches and any billing, straight away. It can't
              be undone.
            </Meta>
            <DeleteAccount />
          </section>
        </Panel>
      </main>
    </AppShell>
  );
}
