import { nextUkDeadline } from "@/lib/data";

export const dynamic = "force-dynamic";

/** Soonest real UK early-careers deadline crawled, cached for 10 minutes (M2 spec §5.1). */
export async function GET() {
  const deadline = await nextUkDeadline().catch(() => null);
  return Response.json(
    { deadline },
    { headers: { "cache-control": "public, max-age=60, s-maxage=600, stale-while-revalidate=600" } },
  );
}
