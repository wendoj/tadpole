import { currentUser } from "@/lib/auth";
import { getCvStatus } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "not_signed_in" }, { status: 401 });
  const status = await getCvStatus(user.id, (await params).id);
  if (!status) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json(status, { headers: { "cache-control": "no-store" } });
}
