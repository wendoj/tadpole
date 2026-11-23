import { Profile } from "@tadpole/schema";
import type { Handler } from "../defineTask.ts";
import { FILTERS, MAX_MATCHES, nextRerankAt, RERANK_TOP, score, upsertMatches } from "../matching.ts";

/** A newly embedded job: add it for every confirmed profile it passes, without rescoring them (spec §7.2). */
export const matchJob =
  (): Handler<"match_job"> =>
  async ({ jobId }, helpers) => {
    const rerankFor = await helpers.withPgClient(async (pg) => {
      const { rows } = await pg.query(
        `SELECT p.user_id, p.profile, p.profile_hash, j.skills, j.first_seen_at,
                (1 - (p.embedding <=> e.embedding))::float8 AS vector_score
         FROM jobs j JOIN job_embeddings e ON e.job_id = j.id
         JOIN profiles p ON p.confirmed_at IS NOT NULL AND p.embedding IS NOT NULL AND p.embedding_model = e.model
         WHERE j.id = $1 AND ${FILTERS}`,
        [jobId],
      );
      const users: string[] = [];
      for (const r of rows) {
        const s = score(Profile.parse(r.profile), { job_id: jobId, ...r });
        const { rows: rank } = await pg.query(
          `SELECT count(*) FILTER (WHERE hybrid_score > $2)::int AS above, count(*)::int AS total
           FROM matches WHERE user_id = $1 AND job_id <> $3`,
          [r.user_id, s.hybrid, jobId],
        );
        const { above = 0, total = 0 } = rank[0] ?? {};
        if (above >= MAX_MATCHES) continue;
        await upsertMatches(pg, r.user_id, r.profile_hash, [{ jobId, ...s }]);
        if (total >= MAX_MATCHES) {
          await pg.query(
            `DELETE FROM matches WHERE user_id = $1 AND job_id IN (
               SELECT job_id FROM matches WHERE user_id = $1 ORDER BY hybrid_score DESC OFFSET $2)`,
            [r.user_id, MAX_MATCHES],
          );
        }
        if (above < RERANK_TOP) users.push(r.user_id);
      }
      return users;
    });
    // One job rarely enters a user's top list alone, so reasons wait for that user's next rerank_user,
    // where the day's new jobs share batched calls. preserve_run_at keeps the first job's time.
    for (const userId of rerankFor) {
      await helpers.addJob(
        "rerank_user",
        { userId },
        { jobKey: `rerank:${userId}`, jobKeyMode: "preserve_run_at", runAt: nextRerankAt(new Date()) },
      );
    }
    helpers.logger.info(`match_job ${jobId}: added for ${rerankFor.length} users in their top ${RERANK_TOP}`);
  };
