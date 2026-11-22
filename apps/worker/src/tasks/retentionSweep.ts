import type { BlobStore } from "@tadpole/storage";
import type { JobHelpers } from "graphile-worker";
import { ulid } from "ulid";
import type { Handler } from "../defineTask.ts";
import type { SendEmail } from "../email.ts";

const BATCH = 200;

/** Every blob a user owns that is recorded in a row. Deleted before the rows, which the cascade removes. */
async function userBlobKeys(helpers: JobHelpers, userIds: string[]): Promise<string[]> {
  if (userIds.length === 0) return [];
  return helpers.withPgClient(async (pg) => {
    const { rows } = await pg.query(
      `SELECT blob_key AS k FROM cv_files WHERE user_id = ANY($1)
       UNION ALL SELECT text_blob_key FROM cv_files WHERE user_id = ANY($1) AND text_blob_key IS NOT NULL
       UNION ALL SELECT cover_letter_key FROM applications WHERE user_id = ANY($1) AND cover_letter_key IS NOT NULL
       UNION ALL SELECT tailored_cv_key FROM applications WHERE user_id = ANY($1) AND tailored_cv_key IS NOT NULL
       UNION ALL SELECT unnest(screenshot_keys) FROM applications WHERE user_id = ANY($1)`,
      [userIds],
    );
    return rows.map((r) => r.k as string);
  });
}

export async function deleteUsers(helpers: JobHelpers, blobs: BlobStore, userIds: string[]) {
  for (const key of await userBlobKeys(helpers, userIds)) await blobs.delete(key);
  await helpers.withPgClient((pg) => pg.query(`DELETE FROM "user" WHERE id = ANY($1)`, [userIds]));
}

/** M2 spec §3.3 and spec §3.6. Runs daily; every step is safe to repeat. */
export const retentionSweep =
  (deps: { blobs: BlobStore; sendEmail: SendEmail }): Handler<"retention_sweep"> =>
  async (_payload, helpers) => {
    const counts: Record<string, number> = {};
    const q = async (name: string, sql: string, values: unknown[] = []) => {
      const { rowCount } = await helpers.withPgClient((pg) => pg.query(sql, values));
      counts[name] = rowCount ?? 0;
    };

    for (;;) {
      const ids = await helpers.withPgClient(async (pg) => {
        const { rows } = await pg.query(
          `SELECT id FROM "user" WHERE is_anonymous AND created_at < now() - interval '7 days' LIMIT $1`,
          [BATCH],
        );
        return rows.map((r) => r.id as string);
      });
      if (ids.length === 0) break;
      await deleteUsers(helpers, deps.blobs, ids);
      counts.anonymous = (counts.anonymous ?? 0) + ids.length;
    }

    const toWarn = await helpers.withPgClient(async (pg) => {
      const { rows } = await pg.query(
        `SELECT u.id, u.email FROM "user" u
         WHERE NOT u.is_anonymous AND u.last_active_at < now() - interval '11 months'
           AND NOT EXISTS (SELECT 1 FROM notifications n WHERE n.user_id = u.id AND n.kind = 'inactivity_warning'
                           AND n.sent_at > u.last_active_at)
         LIMIT $1`,
        [BATCH],
      );
      return rows as { id: string; email: string }[];
    });
    for (const u of toWarn) {
      const { rowCount } = await helpers.withPgClient((pg) =>
        pg.query(
          `INSERT INTO notifications (id, user_id, kind, dedup_key) VALUES ($1, $2, 'inactivity_warning', $3)
           ON CONFLICT DO NOTHING`,
          [ulid(), u.id, `inactivity:${new Date().toISOString().slice(0, 7)}`],
        ),
      );
      if (!rowCount) continue;
      await deps.sendEmail({
        to: u.email,
        subject: "We'll delete your tadpole account in 30 days",
        text:
          "You haven't signed in to tadpole for 11 months. To protect your data, we'll delete your account, CV and matches in 30 days.\n\n" +
          "To keep them, sign in at https://tadpole.work/login before then.",
      });
    }
    counts.warned = toWarn.length;

    const inactive = await helpers.withPgClient(async (pg) => {
      const { rows } = await pg.query(
        `SELECT u.id FROM "user" u WHERE NOT u.is_anonymous AND u.last_active_at < now() - interval '12 months'
           AND EXISTS (SELECT 1 FROM notifications n WHERE n.user_id = u.id AND n.kind = 'inactivity_warning'
                       AND n.sent_at > u.last_active_at AND n.sent_at < now() - interval '30 days')
         LIMIT $1`,
        [BATCH],
      );
      return rows.map((r) => r.id as string);
    });
    await deleteUsers(helpers, deps.blobs, inactive);
    counts.inactive = inactive.length;

    const oldCvs = await helpers.withPgClient(async (pg) => {
      const { rows } = await pg.query(
        `SELECT c.id, c.blob_key, c.text_blob_key FROM cv_files c
         WHERE c.uploaded_at < now() - interval '30 days'
           AND NOT EXISTS (SELECT 1 FROM profiles p WHERE p.source_cv_id = c.id)
         LIMIT $1`,
        [BATCH],
      );
      return rows as { id: string; blob_key: string; text_blob_key: string | null }[];
    });
    for (const c of oldCvs) {
      await deps.blobs.delete(c.blob_key);
      if (c.text_blob_key) await deps.blobs.delete(c.text_blob_key);
    }
    await q("supersededCvs", `DELETE FROM cv_files WHERE id = ANY($1)`, [oldCvs.map((c) => c.id)]);

    await q("uploadLimits", `DELETE FROM upload_limits WHERE day < current_date - 2`);
    await q("stripeEvents", `DELETE FROM stripe_events WHERE received_at < now() - interval '90 days'`);
    await q("crawlRuns", `DELETE FROM crawl_runs WHERE started_at < now() - interval '30 days'`);
    await q("enrichmentCache", `DELETE FROM enrichment_cache WHERE created_at < now() - interval '90 days'`);
    await q("rerankCache", `DELETE FROM rerank_cache WHERE created_at < now() - interval '90 days'`);
    await q("llmCalls", `DELETE FROM llm_calls WHERE created_at < now() - interval '180 days'`);
    await q("notifications", `DELETE FROM notifications WHERE sent_at < now() - interval '180 days'`);
    await q(
      "closedMatches",
      `DELETE FROM matches m USING jobs j WHERE j.id = m.job_id AND j.status = 'closed'`,
    );
    await q(
      "closedJobs",
      `DELETE FROM jobs j WHERE j.status = 'closed' AND j.closed_at < now() - interval '365 days'
         AND NOT EXISTS (SELECT 1 FROM applications a WHERE a.job_id = j.id)
         AND NOT EXISTS (SELECT 1 FROM saved_jobs s WHERE s.job_id = j.id)
         AND NOT EXISTS (SELECT 1 FROM match_feedback f WHERE f.job_id = j.id)`,
    );
    helpers.logger.info(`retention_sweep: ${JSON.stringify(counts)}`);
  };
