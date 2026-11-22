import { currentUser } from "@/lib/auth";
import { getDb } from "@/lib/server";

export const dynamic = "force-dynamic";

/** Records the click for the "Did you apply?" prompt, then sends the student to the employer's form. */
export async function GET(_req: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await params;
  const pg = getDb().$client;
  const { rows } = await pg.query(`SELECT apply_url FROM jobs WHERE id = $1`, [jobId]);
  const url = rows[0]?.apply_url as string | undefined;
  if (!url || !/^https?:\/\//.test(url)) return new Response("Not found", { status: 404 });
  const user = await currentUser();
  if (user) {
    await pg.query(
      `INSERT INTO apply_clicks (user_id, job_id) VALUES ($1, $2) ON CONFLICT (user_id, job_id) DO NOTHING`,
      [user.id, jobId],
    );
  }
  return Response.redirect(url, 303);
}
