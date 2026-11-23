import { getDb } from "@/lib/server";

const WEEK = 60 * 60 * 24 * 7;
const DOMAIN = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;

/**
 * An employer's logo, fetched by the server so the student's browser never tells a third party
 * which employers they are looking at. Only domains from the companies table are fetched.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ companyId: string }> }) {
  const { companyId } = await params;
  const { rows } = await getDb().$client.query("SELECT domain FROM companies WHERE id = $1", [companyId]);
  const domain: string | undefined = rows[0]?.domain;
  if (!domain || !DOMAIN.test(domain)) return new Response(null, { status: 404 });
  const res = await fetch(`https://www.google.com/s2/favicons?domain=${domain}&sz=64`, {
    next: { revalidate: WEEK },
  });
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || !type.startsWith("image/")) return new Response(null, { status: 404 });
  return new Response(await res.arrayBuffer(), {
    headers: {
      "content-type": type,
      "cache-control": `public, max-age=${WEEK}, stale-while-revalidate=${WEEK}`,
    },
  });
}
