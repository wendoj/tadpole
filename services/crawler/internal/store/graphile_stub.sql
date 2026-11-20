-- For sqlc type-checking only. graphile-worker installs the real function
-- (same name and parameter names) when apps/worker runs its migrations.
CREATE SCHEMA graphile_worker;
CREATE FUNCTION graphile_worker.add_job(
  identifier text,
  payload json DEFAULT NULL,
  queue_name text DEFAULT NULL,
  run_at timestamptz DEFAULT NULL,
  max_attempts integer DEFAULT NULL,
  job_key text DEFAULT NULL,
  priority integer DEFAULT NULL,
  flags text[] DEFAULT NULL,
  job_key_mode text DEFAULT 'replace'
) RETURNS void LANGUAGE sql AS $$ SELECT $$;
