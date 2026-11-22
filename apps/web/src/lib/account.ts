import "server-only";
import { stripe } from "./billing";
import { getBlobs, getDb } from "./server";

const pg = () => getDb().$client;

/** Everything tadpole holds about one user, for the UK GDPR export (spec §10). */
export async function exportData(userId: string) {
  const one = async (sql: string) => (await pg().query(sql, [userId])).rows;
  const [user, profile, cvFiles, matches, saved, feedback, applications, notifications, subscription] =
    await Promise.all([
      one(`SELECT id, email, name, created_at, age_confirmed_at, last_active_at FROM "user" WHERE id = $1`),
      one(`SELECT profile, confirmed_at, year_of_study, grad_year, target_countries, wanted_types, place_ids,
             remote_ok, sectors, alerts_enabled, updated_at FROM profiles WHERE user_id = $1`),
      one(`SELECT id, size_bytes, status, sectors, uploaded_at FROM cv_files WHERE user_id = $1`),
      one(`SELECT m.job_id, j.title, c.name AS company, m.llm_score, m.reasons, m.created_at
           FROM matches m JOIN jobs j ON j.id = m.job_id JOIN companies c ON c.id = j.company_id WHERE m.user_id = $1`),
      one(`SELECT job_id, created_at FROM saved_jobs WHERE user_id = $1`),
      one(`SELECT job_id, signal, reason, created_at FROM match_feedback WHERE user_id = $1`),
      one(`SELECT id, job_id, mode, status, submitted_at, created_at FROM applications WHERE user_id = $1`),
      one(`SELECT kind, job_id, sent_at FROM notifications WHERE user_id = $1`),
      one(
        `SELECT status, trial_end, current_period_end, cancel_at_period_end FROM subscriptions WHERE user_id = $1`,
      ),
    ]);
  return {
    exportedAt: new Date().toISOString(),
    account: user[0] ?? null,
    profile: profile[0] ?? null,
    cvFiles: cvFiles.map((c) => ({ ...c, download: `/api/me/cv/${c.id}` })),
    matches,
    saved,
    feedback,
    applications,
    notifications,
    subscription: subscription[0] ?? null,
  };
}

/** Cancels billing, deletes every stored file, then the user row; the cascade removes the rest (spec §3.5). */
export async function deleteAccount(userId: string) {
  const { rows: subs } = await pg().query(
    `SELECT stripe_subscription_id FROM subscriptions WHERE user_id = $1 AND stripe_subscription_id IS NOT NULL
       AND status NOT IN ('canceled')`,
    [userId],
  );
  for (const s of subs) await stripe().subscriptions.cancel(s.stripe_subscription_id);

  const { rows } = await pg().query(
    `SELECT blob_key AS k FROM cv_files WHERE user_id = $1
     UNION ALL SELECT text_blob_key FROM cv_files WHERE user_id = $1 AND text_blob_key IS NOT NULL
     UNION ALL SELECT cover_letter_key FROM applications WHERE user_id = $1 AND cover_letter_key IS NOT NULL
     UNION ALL SELECT tailored_cv_key FROM applications WHERE user_id = $1 AND tailored_cv_key IS NOT NULL
     UNION ALL SELECT unnest(screenshot_keys) FROM applications WHERE user_id = $1`,
    [userId],
  );
  for (const r of rows) await getBlobs().delete(r.k);
  await pg().query(`DELETE FROM "user" WHERE id = $1`, [userId]);
}
