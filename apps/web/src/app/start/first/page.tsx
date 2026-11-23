import { redirect } from "next/navigation";
import { AppHeader } from "@/components/app/app-header";
import { RefreshWhilePending } from "@/components/app/match-actions";
import { FirstMatchCard } from "@/components/app/match-card";
import { PondTile } from "@/components/app/pond-tile";
import { Heading, Text } from "@/components/ui";
import { currentUser } from "@/lib/auth";
import { getMatches, getProfile } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function FirstMatchPage() {
  const user = await currentUser();
  if (!user) redirect("/start");
  const state = await getProfile(user.id);
  if (!state?.confirmed) redirect("/start/confirm");

  const matches = await getMatches(user.id);
  const open = matches.filter((m) => m.status === "not_applied");
  const best = open[0];
  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-2xl px-4 py-12 md:py-16">
        {best ? (
          <>
            <RefreshWhilePending pending={best.reasons ? 0 : 1} />
            <FirstMatchCard match={best} total={open.length} />
          </>
        ) : (
          <>
            <RefreshWhilePending pending={1} />
            <PondTile swimming />
            <Heading as="h1" size="title" className="mt-6">
              Finding roles that fit
            </Heading>
            <Text tone="subtle" className="mt-2">
              This page updates by itself. If nothing fits, we'll show you what we cover today.
            </Text>
            <a href="/matches" className="mt-4 inline-block text-label font-medium text-fg-link">
              Go to my matches
            </a>
          </>
        )}
      </main>
    </>
  );
}
