-- name: Ping :one
SELECT 1::int AS ok;

-- name: GraphileInstalled :one
SELECT (to_regproc('graphile_worker.add_job') IS NOT NULL)::bool AS installed;

-- name: CreateCrawlRun :exec
INSERT INTO crawl_runs (id, trigger) VALUES (@id, @trigger);

-- Spec §3.3: the CTE must be MATERIALIZED or the LIMIT is not honoured.
-- name: ClaimDueCompanies :many
WITH due AS MATERIALIZED (
  SELECT c.id FROM companies c
  WHERE c.enabled
    AND (c.crawl_lease_until IS NULL OR c.crawl_lease_until < now())
    AND (c.last_crawled_at IS NULL OR c.last_crawled_at < now() - make_interval(secs => @min_age_seconds::float8))
    AND (cardinality(@only_ids::text[]) = 0 OR c.id = ANY(@only_ids::text[]))
  ORDER BY c.last_crawled_at NULLS FIRST
  LIMIT @max_companies
  FOR UPDATE SKIP LOCKED
)
UPDATE companies c
SET crawl_lease_until = now() + make_interval(secs => @lease_seconds::float8)
FROM due WHERE c.id = due.id
RETURNING c.id, c.ats_type, c.board_slug, c.etag;

-- name: InsertCrawlResult :exec
INSERT INTO crawl_results (crawl_run_id, company_id, status, http_status, jobs_seen, duration_ms, error, raw_blob_key)
VALUES (@crawl_run_id, @company_id, @status, @http_status, @jobs_seen, @duration_ms, @error, @raw_blob_key);

-- name: FinishCompanyCrawl :exec
UPDATE companies SET
  last_crawled_at = now(),
  last_status = @status::text,
  etag = COALESCE(sqlc.narg(etag), etag),
  consecutive_failures = CASE WHEN @status::text IN ('ok', 'not_modified') THEN 0 ELSE consecutive_failures + 1 END,
  crawl_lease_until = NULL
WHERE id = @id;

-- name: FinishCrawlRun :exec
UPDATE crawl_runs SET
  finished_at = now(),
  companies = @companies,
  not_modified = @not_modified,
  errors = @errors,
  jobs_new = @jobs_new,
  jobs_updated = @jobs_updated,
  jobs_closed = @jobs_closed
WHERE id = @id;

-- name: EnqueueEnrich :exec
SELECT graphile_worker.add_job(
  'job_enrich',
  json_build_object('jobId', @job_id::text, 'contentHash', @content_hash::text),
  job_key => 'enrich:' || @job_id::text
);
