import type { PoolClient } from "pg";

export type LinkResult = { movedProfile: boolean };

/**
 * Moves an anonymous user's data to the account they just signed up or signed in with
 * (M2 spec §3.1). Better Auth deletes the anonymous user afterwards, and the cascade
 * removes whatever was not moved. If the account already has a profile, it wins and the
 * anonymous CV is kept as an extra file the student can switch to.
 */
export async function linkAnonymousData(c: PoolClient, anonId: string, userId: string): Promise<LinkResult> {
  await c.query("BEGIN");
  try {
    const { rowCount: hasProfile } = await c.query("SELECT 1 FROM profiles WHERE user_id = $1", [userId]);

    await c.query(
      `UPDATE cv_files a SET user_id = $2
       WHERE a.user_id = $1
         AND NOT EXISTS (SELECT 1 FROM cv_files b WHERE b.user_id = $2 AND b.sha256 = a.sha256)`,
      [anonId, userId],
    );
    const merges = [
      `INSERT INTO saved_jobs (user_id, job_id, created_at)
       SELECT $2, job_id, created_at FROM saved_jobs WHERE user_id = $1 ON CONFLICT DO NOTHING`,
      `INSERT INTO match_feedback (user_id, job_id, signal, reason, created_at)
       SELECT $2, job_id, signal, reason, created_at FROM match_feedback WHERE user_id = $1 ON CONFLICT DO NOTHING`,
      `INSERT INTO apply_clicks (user_id, job_id, clicked_at, prompt_state)
       SELECT $2, job_id, clicked_at, prompt_state FROM apply_clicks WHERE user_id = $1 ON CONFLICT DO NOTHING`,
    ];
    for (const sql of merges) await c.query(sql, [anonId, userId]);

    if (!hasProfile) {
      await c.query("UPDATE profiles SET user_id = $2 WHERE user_id = $1", [anonId, userId]);
      await c.query("UPDATE matches SET user_id = $2 WHERE user_id = $1", [anonId, userId]);
      await c.query(
        `INSERT INTO rerank_cache (user_id, profile_hash, content_hash, model_version, result, created_at)
         SELECT $2, profile_hash, content_hash, model_version, result, created_at FROM rerank_cache WHERE user_id = $1
         ON CONFLICT DO NOTHING`,
        [anonId, userId],
      );
    }
    await c.query(
      `UPDATE "user" u SET age_confirmed_at = COALESCE(u.age_confirmed_at, a.age_confirmed_at), last_active_at = now()
       FROM "user" a WHERE u.id = $2 AND a.id = $1`,
      [anonId, userId],
    );
    await c.query("COMMIT");
    return { movedProfile: !hasProfile };
  } catch (err) {
    await c.query("ROLLBACK");
    throw err;
  }
}
