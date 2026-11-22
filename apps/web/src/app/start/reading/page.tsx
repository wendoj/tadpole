import { redirect } from "next/navigation";
import { AppHeader } from "@/components/app/app-header";
import { PondTile } from "@/components/app/pond-tile";
import { Reading } from "@/components/app/reading";
import { currentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ReadingPage({ searchParams }: { searchParams: Promise<{ cv?: string }> }) {
  const { cv } = await searchParams;
  const user = await currentUser();
  if (!user || !cv) redirect("/start");
  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-2xl px-4 py-12 md:py-16">
        <PondTile swimming />
        <Reading cvId={cv} />
      </main>
    </>
  );
}
