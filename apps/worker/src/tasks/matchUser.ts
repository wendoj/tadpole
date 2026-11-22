import type { CvLlm } from "@tadpole/llm";
import { Profile } from "@tadpole/schema";
import type { Handler } from "../defineTask.ts";
import { type Embedder, toPgVector } from "../embed.ts";
import {
  type Candidate,
  FILTERS,
  MAX_MATCHES,
  profileText,
  rerankTop,
  score,
  upsertMatches,
} from "../matching.ts";

/** Full funnel for one confirmed profile (spec §7.2), then LLM reasons for the top 20. */
export const matchUser =
  (deps: { embedder: Embedder; cvLlm?: CvLlm }): Handler<"match_user"> =>
  async ({ userId }, helpers) => {
    const row = await helpers.withPgClient(async (pg) => {
      const { rows } = await pg.query(
        `SELECT profile, profile_hash, embedding::text AS embedding, embedding_model FROM profiles
         WHERE user_id = $1 AND confirmed_at IS NOT NULL`,
        [userId],
      );
      return rows[0];
    });
    if (!row) {
      helpers.logger.info(`match_user ${userId}: no confirmed profile`);
      return;
    }
    const profile = Profile.parse(row.profile);

    let vector: string = row.embedding;
    if (!vector || row.embedding_model !== deps.embedder.model) {
      vector = toPgVector(await deps.embedder.embedQuery(profileText(profile)));
      await helpers.withPgClient((pg) =>
        pg.query(
          `UPDATE profiles SET embedding = $2, embedding_model = $3 WHERE user_id = $1 AND profile_hash = $4`,
          [userId, vector, deps.embedder.model, row.profile_hash],
        ),
      );
    }

    await helpers.withPgClient(async (pg) => {
      await pg.query("BEGIN");
      try {
        await pg.query("SET LOCAL hnsw.iterative_scan = relaxed_order");
        await pg.query("SET LOCAL hnsw.ef_search = 400");
        const { rows: candidates } = await pg.query<Candidate>(
          `WITH p AS (SELECT * FROM profiles WHERE user_id = $2),
           cand AS MATERIALIZED (
             SELECT j.id AS job_id, j.skills, j.first_seen_at, e.embedding <=> $1 AS dist
             FROM job_embeddings e JOIN jobs j ON j.id = e.job_id, p
             WHERE e.model = $3 AND ${FILTERS}
             ORDER BY e.embedding <=> $1
             LIMIT $4)
           SELECT job_id, skills, first_seen_at, (1 - dist)::float8 AS vector_score FROM cand ORDER BY dist`,
          [vector, userId, deps.embedder.model, MAX_MATCHES],
        );
        const scored = candidates.map((c) => ({ jobId: c.job_id, ...score(profile, c) }));
        await pg.query("DELETE FROM matches WHERE user_id = $1 AND NOT (job_id = ANY($2::text[]))", [
          userId,
          scored.map((s) => s.jobId),
        ]);
        await upsertMatches(pg, userId, row.profile_hash, scored);
        await pg.query("COMMIT");
        helpers.logger.info(`match_user ${userId}: ${scored.length} matches`);
      } catch (err) {
        await pg.query("ROLLBACK");
        throw err;
      }
    });

    if (deps.cvLlm) await rerankTop(helpers.withPgClient, deps.cvLlm, userId, (m) => helpers.logger.warn(m));
  };
