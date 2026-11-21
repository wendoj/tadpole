-- name: EnqueueEmbed :exec
SELECT graphile_worker.add_job(
  'job_embed',
  json_build_object('jobId', @job_id::text, 'contentHash', @content_hash::text),
  job_key => 'embed:' || @job_id::text
);

-- name: ListCompanyJobs :many
SELECT id, external_id, content_hash, status, enriched_hash, embedded_hash, duplicate_of
FROM jobs WHERE company_id = @company_id;

-- Writes only crawler-owned columns (spec §3.3). A reappearing job is reopened.
-- name: UpsertJob :one
INSERT INTO jobs (
  id, company_id, external_id, title, description_md, apply_url, place_ids, locations_raw, country_codes,
  work_mode, rule_type, rule_type_confidence, salary_min_minor, salary_max_minor, salary_currency,
  salary_period, posted_at, closes_at, rolling, dedup_key, content_hash, simhash, raw_blob_key
) VALUES (
  @id, @company_id, @external_id, @title, @description_md, @apply_url, @place_ids, @locations_raw,
  @country_codes, @work_mode, @rule_type, @rule_type_confidence, sqlc.narg(salary_min_minor),
  sqlc.narg(salary_max_minor), sqlc.narg(salary_currency), sqlc.narg(salary_period), sqlc.narg(posted_at),
  sqlc.narg(closes_at), @rolling, @dedup_key, @content_hash, @simhash, @raw_blob_key
)
ON CONFLICT (company_id, external_id) DO UPDATE SET
  title = EXCLUDED.title,
  description_md = EXCLUDED.description_md,
  apply_url = EXCLUDED.apply_url,
  place_ids = EXCLUDED.place_ids,
  locations_raw = EXCLUDED.locations_raw,
  country_codes = EXCLUDED.country_codes,
  work_mode = EXCLUDED.work_mode,
  rule_type = EXCLUDED.rule_type,
  rule_type_confidence = EXCLUDED.rule_type_confidence,
  salary_min_minor = EXCLUDED.salary_min_minor,
  salary_max_minor = EXCLUDED.salary_max_minor,
  salary_currency = EXCLUDED.salary_currency,
  salary_period = EXCLUDED.salary_period,
  posted_at = COALESCE(EXCLUDED.posted_at, jobs.posted_at),
  closes_at = EXCLUDED.closes_at,
  rolling = EXCLUDED.rolling,
  dedup_key = EXCLUDED.dedup_key,
  content_hash = EXCLUDED.content_hash,
  simhash = EXCLUDED.simhash,
  raw_blob_key = EXCLUDED.raw_blob_key,
  status = 'open',
  closed_at = NULL,
  missed_crawls = 0,
  last_seen_at = now(),
  updated_at = now()
RETURNING id, first_seen_at;

-- The earliest open posting of the same role is canonical (spec §5.2).
-- name: FindCanonical :many
SELECT id FROM jobs
WHERE company_id = @company_id AND id <> @id AND status = 'open' AND duplicate_of IS NULL
  AND first_seen_at <= @first_seen_at
  AND (dedup_key = @dedup_key
       OR (lower(title) = lower(@title) AND place_ids && @place_ids::text[]
           AND bit_count((simhash # @simhash::bigint)::bit(64)) <= 3))
ORDER BY first_seen_at, id
LIMIT 1;

-- name: SetDuplicateOf :exec
UPDATE jobs SET duplicate_of = sqlc.narg(duplicate_of), embedded_hash = NULL WHERE id = @id;

-- name: MarkUnseen :exec
UPDATE jobs SET missed_crawls = missed_crawls + 1
WHERE company_id = @company_id AND status = 'open' AND NOT (external_id = ANY(@seen::text[]));

-- name: CloseMissing :many
UPDATE jobs SET status = 'closed', closed_at = now(), embedded_hash = NULL
WHERE company_id = @company_id AND status = 'open' AND missed_crawls >= @threshold::int
RETURNING id;

-- name: DeleteEmbeddings :exec
DELETE FROM job_embeddings WHERE job_id = ANY(@job_ids::text[]);

-- name: ReleaseDuplicates :many
UPDATE jobs SET duplicate_of = NULL
WHERE duplicate_of = ANY(@canonical_ids::text[]) AND status = 'open'
RETURNING id, content_hash, enriched_hash, rule_type, country_codes;

-- name: TouchOpenJobs :exec
UPDATE jobs SET last_seen_at = now() WHERE company_id = @company_id AND status = 'open';
