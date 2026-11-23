// Queues enrichment for every open job that passes the enrichment policy (spec §5.2) but
// has not been enriched at its current content, or was enriched before summaries existed
// and could still be matched. The crawler only queues jobs when they change, so run this
// after enabling a region, after tasks were dropped, or after an enrichment field is added.
// Usage: node src/backfill.ts
import pg from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");
const regions = (process.env.ENABLED_REGIONS ?? "GB")
  .split(",")
  .map((r) => r.trim().toUpperCase())
  .filter(Boolean);

const client = new pg.Client({ connectionString });
await client.connect();
try {
  const { rows } = await client.query(
    `WITH due AS (
       SELECT id, content_hash,
         enriched_hash IS NOT DISTINCT FROM content_hash
           AND (summary IS NOT NULL OR opportunity_type = 'not_early_careers') AS enriched
       FROM jobs
       WHERE status = 'open' AND duplicate_of IS NULL AND rule_type <> 'not_early_careers'
         AND country_codes && $1::text[]
         AND (enriched_hash IS DISTINCT FROM content_hash
              OR (summary IS NULL AND opportunity_type <> 'not_early_careers')
              OR (opportunity_type <> 'not_early_careers' AND embedded_hash IS DISTINCT FROM content_hash)))
     SELECT count(*) FILTER (WHERE NOT enriched) AS enrich, count(*) FILTER (WHERE enriched) AS embed,
       count(graphile_worker.add_job(
         CASE WHEN enriched THEN 'job_embed' ELSE 'job_enrich' END,
         json_build_object('jobId', id, 'contentHash', content_hash),
         job_key => CASE WHEN enriched THEN 'embed:' ELSE 'enrich:' END || id)) AS queued
     FROM due`,
    [regions],
  );
  console.log(
    `queued ${rows[0].enrich} job_enrich and ${rows[0].embed} job_embed (regions ${regions.join(",")})`,
  );
} finally {
  await client.end();
}
