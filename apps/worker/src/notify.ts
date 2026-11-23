import type { NOTIFICATION_KINDS } from "@tadpole/schema";
import type { JobHelpers } from "graphile-worker";
import { ulid } from "ulid";
import type { Email, SendEmail } from "./email.ts";

type NotificationKind = (typeof NOTIFICATION_KINDS)[number];

export const appUrl = () => process.env.BETTER_AUTH_URL ?? "https://tadpole.work";

export const MIN_ALERT_SCORE = 60;

export type Role = { jobId: string; title: string; company: string; closesAt: Date | null };

const day = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Europe/London" });

export const roleLines = (roles: Role[]) =>
  roles
    .map(
      (r) =>
        `${r.title}, ${r.company}${r.closesAt ? ` (closes ${day(r.closesAt)})` : ""}\n${appUrl()}/go/${r.jobId}`,
    )
    .join("\n\n");

export const footer = () => `\n\nTurn these emails off in settings: ${appUrl()}/settings`;

/**
 * Claims each key in `notifications` (spec §3.3), sends one email for the keys this run claimed,
 * and releases them if sending fails so the retried job sends them again.
 * Returns the claimed job ids; an empty list means everything was already sent.
 */
export async function sendOnce(
  helpers: JobHelpers,
  sendEmail: SendEmail,
  userId: string,
  claims: { kind: NotificationKind; dedupKey: string; jobId: string | null }[],
  compose: (claimedJobIds: (string | null)[]) => Email,
): Promise<(string | null)[]> {
  const claimed = await helpers.withPgClient(async (pg) => {
    const { rows } = await pg.query(
      `INSERT INTO notifications (id, user_id, kind, dedup_key, job_id)
       SELECT r.id, $1, r.kind, r.dedup_key, r.job_id
       FROM unnest($2::text[], $3::text[], $4::text[], $5::text[]) AS r(id, kind, dedup_key, job_id)
       ON CONFLICT (user_id, dedup_key) DO NOTHING
       RETURNING id, job_id`,
      [
        userId,
        claims.map(() => ulid()),
        claims.map((c) => c.kind),
        claims.map((c) => c.dedupKey),
        claims.map((c) => c.jobId),
      ],
    );
    return rows as { id: string; job_id: string | null }[];
  });
  if (claimed.length === 0) return [];
  try {
    await sendEmail(compose(claimed.map((c) => c.job_id)));
  } catch (err) {
    await helpers.withPgClient((pg) =>
      pg.query(`DELETE FROM notifications WHERE id = ANY($1)`, [claimed.map((c) => c.id)]),
    );
    throw err;
  }
  return claimed.map((c) => c.job_id);
}
