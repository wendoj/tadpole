import { enrichJob, enrichJobModelVersion, type JobsLlm } from "@tadpole/llm";
import { JobEnrichment } from "@tadpole/schema";
import type { Handler } from "../defineTask.ts";

const year = (y: number | null) => (y !== null && y >= 2000 && y <= 2100 ? y : null);

/** Spec §5.2 and §3.3: writes only worker-owned columns, and only if the posting hasn't changed meanwhile. */
export const jobEnrich =
  (llm: JobsLlm): Handler<"job_enrich"> =>
  async ({ jobId, contentHash }, helpers) => {
    const modelVersion = enrichJobModelVersion(llm);
    const job = await helpers.withPgClient(async (pg) => {
      const { rows } = await pg.query(
        `SELECT j.title, j.description_md, j.locations_raw, j.enriched_hash, j.summary, j.status, j.duplicate_of,
                c.name AS company, ec.result AS cached
         FROM jobs j JOIN companies c ON c.id = j.company_id
         LEFT JOIN enrichment_cache ec ON ec.content_hash = j.content_hash AND ec.model_version = $3
         WHERE j.id = $1 AND j.content_hash = $2`,
        [jobId, contentHash, modelVersion],
      );
      return rows[0];
    });
    const enriched = job?.enriched_hash === contentHash && job.summary !== null;
    if (!job || enriched || job.status !== "open" || job.duplicate_of) {
      helpers.logger.info(
        `job_enrich ${jobId}: nothing to do (changed, closed, duplicate or already enriched)`,
      );
      return;
    }

    const cached = job.cached ? JobEnrichment.safeParse(job.cached) : undefined;
    const e = cached?.success
      ? cached.data
      : await enrichJob(llm, {
          company: job.company,
          title: job.title,
          locations: job.locations_raw,
          descriptionMd: job.description_md,
        });
    const gradMin = year(e.gradYearMin);
    const gradMax = year(e.gradYearMax);
    const [lo, hi] =
      gradMin !== null && gradMax !== null && gradMin > gradMax ? [gradMax, gradMin] : [gradMin, gradMax];
    const duration =
      e.durationMonths !== null && e.durationMonths >= 1 && e.durationMonths <= 36 ? e.durationMonths : null;

    await helpers.withPgClient(async (pg) => {
      await pg.query("BEGIN");
      try {
        if (!cached?.success) {
          await pg.query(
            `INSERT INTO enrichment_cache (content_hash, model_version, result) VALUES ($1, $2, $3)
             ON CONFLICT DO NOTHING`,
            [contentHash, modelVersion, JSON.stringify(e)],
          );
        }
        const { rows } = await pg.query(
          `UPDATE jobs SET llm_type = $3, start_season = $4, duration_months = $5, coop_term_lengths = $6,
             eligible_years = $7, grad_year_min = $8, grad_year_max = $9, degree_reqs = $10, right_to_work = $11,
             skills = $12, summary = $13, enriched_hash = $2, updated_at = now()
           WHERE id = $1 AND content_hash = $2
           RETURNING opportunity_type`,
          [
            jobId,
            contentHash,
            e.opportunityType,
            e.startSeason,
            duration,
            e.coopTermLengths.filter((n) => n >= 1 && n <= 24),
            e.eligibleYears,
            lo,
            hi,
            JSON.stringify(e.degreeReqs),
            e.rightToWork,
            e.skills,
            e.summary || null,
          ],
        );
        if (rows[0] && rows[0].opportunity_type !== "not_early_careers") {
          await pg.query(
            `SELECT graphile_worker.add_job('job_embed',
               json_build_object('jobId', $1::text, 'contentHash', $2::text), job_key => 'embed:' || $1::text)`,
            [jobId, contentHash],
          );
        }
        await pg.query("COMMIT");
      } catch (err) {
        await pg.query("ROLLBACK");
        throw err;
      }
    });
  };
