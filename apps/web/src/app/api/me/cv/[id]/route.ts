import { currentUser } from "@/lib/auth";
import { getBlobs, getDb } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return new Response("Not signed in", { status: 401 });
  const { rows } = await getDb().$client.query(
    "SELECT blob_key FROM cv_files WHERE id = $1 AND user_id = $2",
    [(await params).id, user.id],
  );
  const bytes = rows[0] ? await getBlobs().get(rows[0].blob_key) : null;
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(new Blob([new Uint8Array(bytes)]), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": 'attachment; filename="tadpole-cv.pdf"',
      "cache-control": "private, no-store",
    },
  });
}
