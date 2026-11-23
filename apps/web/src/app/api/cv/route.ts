import { ulid } from "ulid";
import { currentUser } from "@/lib/auth";
import { getBlobs, getDb } from "@/lib/server";
import {
  clientIp,
  ipHash,
  isPdf,
  MAX_CV_BYTES,
  sha256,
  UPLOAD_ERROR_STATUS,
  type UploadError,
  UploadFields,
  verifyTurnstile,
} from "@/lib/upload";

export const dynamic = "force-dynamic";

const fail = (error: UploadError) => Response.json({ error }, { status: UPLOAD_ERROR_STATUS[error] });

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return fail("not_signed_in");

  const form = await req.formData().catch(() => null);
  const fields = UploadFields.safeParse({
    sectors: form?.get("sectors") ?? "",
    turnstileToken: form?.get("turnstileToken") ?? "",
  });
  if (!fields.success) return fail("invalid_fields");
  const file = form?.get("cv");
  if (!(file instanceof File)) return fail("not_a_pdf");
  if (file.size > MAX_CV_BYTES) return fail("too_large");

  const ip = clientIp(req.headers);
  if (
    !(await verifyTurnstile(fields.data.turnstileToken, ip, {
      secret: process.env.TURNSTILE_SECRET,
      hostnames: process.env.TURNSTILE_HOSTNAMES,
      production: process.env.NODE_ENV === "production",
    }))
  ) {
    return fail("turnstile_failed");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isPdf(bytes)) return fail("not_a_pdf");

  const pg = getDb().$client;
  const day = new Date().toISOString().slice(0, 10);
  const limit = Number(process.env.UPLOADS_PER_IP_PER_DAY ?? 3);
  const key = process.env.UPLOAD_IP_KEY ?? (process.env.NODE_ENV === "production" ? "" : "dev");
  if (!key) throw new Error("UPLOAD_IP_KEY is not set");
  const { rows } = await pg.query(
    `INSERT INTO upload_limits (day, ip_hash, count) VALUES ($1, $2, 1)
     ON CONFLICT (day, ip_hash) DO UPDATE SET count = upload_limits.count + 1
     WHERE upload_limits.count < $3
     RETURNING count`,
    [day, ipHash(ip, day, key), limit],
  );
  if (!rows[0]) return fail("rate_limited");

  const hash = sha256(bytes);
  const existing = await pg.query("SELECT id FROM cv_files WHERE user_id = $1 AND sha256 = $2", [
    user.id,
    hash,
  ]);
  const cvId: string = existing.rows[0]?.id ?? ulid();
  if (!existing.rows[0]) {
    const blobKey = `cv/${user.id}/${cvId}.pdf`;
    await getBlobs().put(blobKey, bytes, "application/pdf");
    await pg.query(
      `INSERT INTO cv_files (id, user_id, blob_key, sha256, size_bytes, sectors) VALUES ($1, $2, $3, $4, $5, $6)`,
      [cvId, user.id, blobKey, hash, bytes.length, fields.data.sectors],
    );
  } else {
    await pg.query("UPDATE cv_files SET sectors = $2, status = 'uploaded' WHERE id = $1", [
      cvId,
      fields.data.sectors,
    ]);
  }
  await pg.query(`UPDATE "user" SET last_active_at = now() WHERE id = $1`, [user.id]);
  await pg.query(
    `SELECT graphile_worker.add_job('profile_build', json_build_object('userId', $1::text, 'cvId', $2::text),
       job_key => 'profile:' || $2::text)`,
    [user.id, cvId],
  );
  return Response.json({ cvId }, { status: 202 });
}
