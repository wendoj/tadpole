import type { Handler } from "../defineTask.ts";
import { type Embedder, toPgVector } from "../embed.ts";

const DESCRIPTION_CHARS = 1_500;

export function jobEmbeddingText(job: {
  title: string;
  company: string;
  skills: string[];
  description_md: string;
}) {
  return [
    `${job.title} at ${job.company}`,
    job.skills.join(", "),
    job.description_md.slice(0, DESCRIPTION_CHARS),
  ]
    .filter(Boolean)
    .join("\n");
}

/** Only open, non-duplicate, early-careers jobs are embedded (spec §3.3). */
export const jobEmbed =
  (embedder: Embedder): Handler<"job_embed"> =>
  async ({ jobId, contentHash }, helpers) => {
    const job = await helpers.withPgClient(async (pg) => {
      const { rows } = await pg.query(
        `SELECT j.title, j.skills, j.description_md, c.name AS company
         FROM jobs j JOIN companies c ON c.id = j.company_id
         WHERE j.id = $1 AND j.content_hash = $2 AND j.enriched_hash = $2 AND j.status = 'open'
           AND j.duplicate_of IS NULL AND j.opportunity_type <> 'not_early_careers'
           AND j.embedded_hash IS DISTINCT FROM $2`,
        [jobId, contentHash],
      );
      return rows[0];
    });
    if (!job) {
      helpers.logger.info(`job_embed ${jobId}: nothing to do`);
      return;
    }

    const [vector] = await embedder.embedPassages([jobEmbeddingText(job)]);
    if (!vector) throw new Error(`job_embed ${jobId}: no vector returned`);

    await helpers.withPgClient(async (pg) => {
      await pg.query("BEGIN");
      try {
        const { rowCount } = await pg.query(
          `UPDATE jobs SET embedded_hash = $2 WHERE id = $1 AND content_hash = $2 AND status = 'open'`,
          [jobId, contentHash],
        );
        if (rowCount) {
          await pg.query(
            `INSERT INTO job_embeddings (job_id, model, content_hash, embedding) VALUES ($1, $2, $3, $4)
             ON CONFLICT (job_id) DO UPDATE SET model = EXCLUDED.model, content_hash = EXCLUDED.content_hash,
               embedding = EXCLUDED.embedding, created_at = now()`,
            [jobId, embedder.model, contentHash, toPgVector(vector)],
          );
          await pg.query(
            `SELECT graphile_worker.add_job('match_job', json_build_object('jobId', $1::text),
               job_key => 'match-job:' || $1::text)`,
            [jobId],
          );
        }
        await pg.query("COMMIT");
      } catch (err) {
        await pg.query("ROLLBACK");
        throw err;
      }
    });
  };
