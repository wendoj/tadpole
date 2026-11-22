import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/app/app-header";
import {
  AlertsToggle,
  AppliedPrompt,
  RefreshWhilePending,
  ResumeAfterSignup,
  SaveButton,
  SignupHost,
} from "@/components/app/match-actions";
import { MatchItem } from "@/components/app/match-card";
import { PondTile } from "@/components/app/pond-tile";
import { buttonClasses, Heading, Panel, Text } from "@/components/ui";
import { currentUser, getAuth } from "@/lib/auth";
import { appliedPrompt, getMatches, getProfile, nextDeadline, pendingReasons } from "@/lib/data";

export const metadata = { title: "Your matches · tadpole" };
export const dynamic = "force-dynamic";

export default async function MatchesPage({ searchParams }: { searchParams: Promise<{ then?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/start");
  const state = await getProfile(user.id);
  if (!state) redirect("/start");
  if (!state.confirmed) redirect("/start/confirm");

  const session = await getAuth().api.getSession({ headers: await headers() });
  const [matches, pending, deadline, prompt] = await Promise.all([
    getMatches(user.id),
    pendingReasons(user.id),
    nextDeadline(user.id),
    appliedPrompt(user.id, session?.session.createdAt ?? new Date()),
  ]);
  const { then } = await searchParams;

  return (
    <>
      <AppHeader column="wide" deadline={deadline} account={user} />
      <main className="mx-auto max-w-3xl px-4 py-12 md:py-16">
        <ResumeAfterSignup then={user.isAnonymous ? undefined : then} />
        <RefreshWhilePending pending={pending} />
        <SignupHost google={Boolean(process.env.GOOGLE_CLIENT_ID)} />
        {prompt && <AppliedPrompt {...prompt} />}

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Heading as="h1" size="title">
              Your matches
            </Heading>
            <Text tone="subtle" numeric className="mt-1">
              {matches.length === 0
                ? "No open roles fit yet."
                : `${matches.length} open ${matches.length === 1 ? "role fits" : "roles fit"} your CV.`}
              {pending > 0 && " Reasons are still arriving."}
            </Text>
          </div>
          <AlertsToggle on={state.alerts} />
        </div>

        {matches.length === 0 ? (
          <div className="mt-8">
            <PondTile />
            <Heading as="h2" size="heading" className="mt-6">
              Nothing fits yet
            </Heading>
            <Text tone="subtle" className="mt-2" measure>
              We cover tech, quant and some finance employers today, and we're adding banks and the Big 4.
              Turn on alerts and we'll email you when a role fits.
            </Text>
            <Link href="/start/confirm" className={buttonClasses({ className: "mt-5" })}>
              Change what I'm looking for
            </Link>
          </div>
        ) : (
          <Panel className="mt-6">
            <ul>
              {matches.map((m, i) => (
                <MatchItem key={m.jobId} match={m} awaitingReason={i < 20 && pending > 0}>
                  <SaveButton jobId={m.jobId} saved={m.saved} />
                </MatchItem>
              ))}
            </ul>
          </Panel>
        )}
      </main>
    </>
  );
}
