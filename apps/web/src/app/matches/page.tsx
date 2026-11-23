import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/app-shell";
import {
  AppliedPrompt,
  RefreshWhilePending,
  ResumeAfterSignup,
  SignupHost,
} from "@/components/app/match-actions";
import { MatchBoard } from "@/components/app/match-board";
import { PondTile } from "@/components/app/pond-tile";
import { Heading, Text } from "@/components/ui";
import { currentUser, getAuth } from "@/lib/auth";
import { appliedPrompt, getMatches, getProfile, pendingReasons } from "@/lib/data";

export const metadata = { title: "Your matches · tadpole" };
export const dynamic = "force-dynamic";

export default async function MatchesPage({ searchParams }: { searchParams: Promise<{ then?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/start");
  const state = await getProfile(user.id);
  if (!state) redirect("/start");
  if (!state.confirmed) redirect("/start/confirm");

  const session = await getAuth().api.getSession({ headers: await headers() });
  const [matches, pending, prompt] = await Promise.all([
    getMatches(user.id),
    pendingReasons(user.id),
    appliedPrompt(user.id, session?.session.createdAt ?? new Date()),
  ]);
  const { then } = await searchParams;
  const toReview = matches.filter((m) => m.status === "not_applied").length;
  return (
    <AppShell current="matches" account={user} matchCount={toReview}>
      <main className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">
        <ResumeAfterSignup then={user.isAnonymous ? undefined : then} />
        <RefreshWhilePending pending={pending} />
        <SignupHost google={Boolean(process.env.GOOGLE_CLIENT_ID)} />
        {prompt && <AppliedPrompt {...prompt} />}
        <div>
          <Heading as="h1" size="title">
            Your matches
          </Heading>
          <Text tone="subtle" numeric className="mt-1.5">
            {toReview === 0
              ? "No new roles to review."
              : `${toReview} open ${toReview === 1 ? "role fits" : "roles fit"} your CV, best first.`}
            {pending > 0 && " Reasons are still arriving."}
          </Text>
        </div>
        <div className="mt-8">
          {matches.length === 0 ? (
            <div className="max-w-xl">
              <PondTile />
              <Heading as="h2" size="heading" className="mt-6">
                Nothing fits yet
              </Heading>
              <Text tone="subtle" className="mt-2" measure>
                We cover tech, quant and some finance employers today, and we're adding banks and the Big 4.
                Turn on alerts in <Link href="/settings">settings</Link> and we'll email you when a role fits.
              </Text>
            </div>
          ) : (
            <MatchBoard matches={matches} pending={pending} now={Date.now()} />
          )}
        </div>
      </main>
    </AppShell>
  );
}
