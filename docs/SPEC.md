# tadpole.work: scaffold spec

Status: draft v0.2 (replaces the Cloudflare Workers design in v0.1)
Scope: monorepo layout, tooling, data model, service contracts, deployment and acceptance criteria for the scaffold (M0), with enough detail on later milestones that M0 leaves the right seams.
Target market: UK students at launch (internships, placements, spring weeks, graduate schemes). The schema is region-aware from M0 so US and Canada can be switched on later (M8) without a migration rewrite.

---

## 0. Decisions

| Topic              | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Why                                                                                                                                                                                                                                                            |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Regions            | Store jobs from every country the crawler sees. Match and market only in `ENABLED_REGIONS` (default `GB`). US (`US`) and Canada (`CA`) ship in M8.                                                                                                                                                                                                                                                                                                                                                                               | ATS boards return all locations, so ingesting US/CA jobs costs almost nothing. The real per-region work is eligibility rules, location parsing, visa wording, seed lists and marketing.                                                                        |
| Hosting            | One Hetzner VPS (EU region) running Dokploy. Cloudflare only for DNS/proxy, R2 and Turnstile.                                                                                                                                                                                                                                                                                                                                                                                                                                    | One box handles ~100k jobs and early users. No platform workarounds. EU hosting is fine under UK GDPR (EU adequacy).                                                                                                                                           |
| Language split     | **Go** for the crawler/ingest daemon. **TypeScript** for the web app, background worker and apply bot.                                                                                                                                                                                                                                                                                                                                                                                                                           | Go fits the concurrent, rate-limited, I/O-bound crawler. TypeScript has the stronger LLM SDKs (structured output with Zod), Playwright, and the UI.                                                                                                            |
| Web + API          | Next.js App Router. Route handlers and server actions are the API. No separate API server.                                                                                                                                                                                                                                                                                                                                                                                                                                       | One TS server instead of Next + Hono.                                                                                                                                                                                                                          |
| Database           | Postgres 17 + pgvector, one database for everything.                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Filters and vector search in one SQL query. Replaces D1, Vectorize and KV.                                                                                                                                                                                     |
| Schema ownership   | Drizzle (`packages/db`) owns the schema and generates SQL migrations. Go reads the same migration files through **sqlc**.                                                                                                                                                                                                                                                                                                                                                                                                        | One source of truth, typed access from both languages, no codegen between them beyond sqlc.                                                                                                                                                                    |
| Background jobs    | **graphile-worker** on Postgres.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Retries, cron, job keys for dedup, and a SQL function (`graphile_worker.add_job`) that Go can call directly, so Go and TS share one queue without Redis.                                                                                                       |
| Browser automation | Playwright (Node) in its own container.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Official, auto-waits, handles iframes and file uploads. Isolated so a crashed browser can't take down the worker.                                                                                                                                              |
| LLM                | `@tadpole/llm`, one client per purpose, each set by `LLM_{JOBS,CV}_PROVIDER`. Until the AWS credits expire (28 Apr 2027): Amazon Bedrock in eu-west-2, `jobs` (public postings only) on `amazon.nova-lite-v1:0`, `cv` (the only client that sees user data) on `eu.anthropic.claude-haiku-4-5-20251001-v1:0`, both through the Converse API with a forced tool for structured output. After that: OpenRouter (`provider=openai`) with two keys and spend caps; `cv` requests carry `provider.zdr` and `data_collection: "deny"`. | Credits pay for inference now; Bedrock keeps prompts in the EU, doesn't train on them, and is covered by AWS's data processing terms. The OpenRouter path stays tested so switching is a config change. Haiku 5.5 is not available on the current AWS account. |
| Embeddings         | `bge-small-en-v1.5` (384 dims) run by the worker on CPU with transformers.js and ONNX; the model is baked into the worker image.                                                                                                                                                                                                                                                                                                                                                                                                 | Free, works on the ARM VPS (the text-embeddings-inference CPU image is amd64-only), and CV text never leaves the server for embedding.                                                                                                                         |
| Files              | Cloudflare R2 through the S3 SDK (TS) and `aws-sdk-go-v2` (Go).                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | No egress fees, off-box storage, also the Postgres backup destination.                                                                                                                                                                                         |
| Auth               | Better Auth (Drizzle adapter): Google + email magic link. Users must be 18 or over under the terms; there is no separate age checkbox.                                                                                                                                                                                                                                                                                                                                                                                           | The 18+ rule lives in the terms, which every user accepts by using tadpole. Re-check Anthropic's and OpenRouter's terms if that changes. School-leaver apprenticeships are stored but not offered in onboarding.                                               |
| Email              | Resend.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Digests, deadline alerts, magic links.                                                                                                                                                                                                                         |
| Monorepo           | pnpm workspaces + Turborepo for TS. The Go module lives in `services/crawler` with its own `go.mod`.                                                                                                                                                                                                                                                                                                                                                                                                                             | Standard tools; one Go module needs no `go.work`.                                                                                                                                                                                                              |
| Lint/format        | Biome (TS), `gofmt` + `golangci-lint` (Go).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |                                                                                                                                                                                                                                                                |
| Testing            | Vitest (TS), Playwright test against local fixture forms (apply bot), `go test` with recorded fixtures and a Postgres from docker compose.                                                                                                                                                                                                                                                                                                                                                                                       |                                                                                                                                                                                                                                                                |

---

## 1. Repository layout

```
tadpole/
├── apps/
│   ├── web/                Next.js: UI, route handlers, server actions, auth
│   ├── worker/             graphile-worker: enrich, embed, match, profile, apply, digest tasks
│   └── applybot/           Playwright HTTP service (internal only)
├── services/
│   └── crawler/            Go daemon: schedule, fetch, normalize, upsert, enqueue
├── packages/
│   ├── db/                 Drizzle schema, migrations (SQL, committed), query helpers
│   ├── schema/             Zod domain types and job payload schemas
│   ├── llm/                Provider setup, versioned prompts, extract/rerank/letter/grounding
│   ├── matching/           Pure scoring: filters, skill overlap, hybrid score, eligibility
│   ├── storage/            BlobStore interface: R2 implementation + filesystem implementation for tests
│   └── tsconfig/
├── seeds/
│   ├── companies.csv       name,ats_type,board_slug,careers_url,sectors,domain
│   └── load.ts
├── infra/
│   ├── docker-compose.dev.yml    Postgres (pgvector image) for local dev and tests
│   └── dokploy.md                Service definitions, env vars, domains, backups
├── docs/
│   ├── SPEC.md
│   └── adr/
├── .github/workflows/      ci.yml, smoke-apply.yml (nightly)
├── biome.json
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── .nvmrc                  24
└── .tool-versions          nodejs 24, golang 1.27, pnpm 10
```

Package scope `@tadpole/*`. Go module path `github.com/wendoj/tadpole/services/crawler`.

---

## 2. Process topology

```
             Cloudflare (DNS proxy, Turnstile, R2)
                         │
                Hetzner VPS · Dokploy (Traefik)
 ┌──────────────────────────────────────────────────────────────┐
 │  web (Next.js) ──────────────┐                               │
 │     │ add_job                ▼                               │
 │     │                 ┌─────────────┐                        │
 │     └───────────────► │  Postgres   │ ◄─── crawler (Go)      │
 │  worker (TS) ◄──jobs──│  + pgvector │      fetch → normalize │
 │     │                 │  + graphile │      → upsert → add_job│
 │     │ HTTP (internal) │    _worker  │                        │
 │     ▼                 └─────────────┘                        │
 │  applybot (Playwright)                                       │
 └──────────────────────────────────────────────────────────────┘
         all services read/write blobs in R2
```

- Only `web` is exposed through Traefik. `crawler` (`/healthz`, `/metrics`, `/admin/crawl`) and `applybot` are on the internal Docker network only.
- Postgres is the integration point. Services never call each other except `worker → applybot` and `web → crawler /admin/crawl` (admin only).

---

## 3. Data model (`packages/db`)

Postgres 17 + pgvector 0.8. The SQL below is the reference DDL. The Drizzle schema is the actual source and must produce exactly this. This schema has been run and tested against `pgvector/pgvector:pg17` (pgvector 0.8.7); the tests are listed in §3.8.

Conventions:

- **IDs:** ULIDs as `text`, generated by the app (TS `ulid`, Go `oklog/ulid/v2`), so they sort by creation time.
- **Time:** `timestamptz` with `DEFAULT now()`. `updated_at` is set by the app (Drizzle `$onUpdate`, explicit in sqlc queries). No triggers.
- **Enumerations:** `text` + `CHECK (... IN (...))` rather than Postgres `ENUM` types. Adding a value is a one-line migration, and Drizzle and sqlc both map them to strings. The same values exist as Zod enums in `@tadpole/schema` and as Go constants; a contract test compares them with the constraints in `pg_constraint`.
- **Lists vs documents:** `text[]` for flat lists that SQL filters on (with GIN indexes). `jsonb` only for nested data SQL never filters on, always with a `jsonb_typeof` check.
- **Money:** integer minor units (pence/cents) in `bigint`, never floats. `£25,000/yr` is `2500000`; `$45.50/hr` is `4550`.
- **Places:** canonical gazetteer ids (`gb:london`, `us:ny:new-york`, `ca:on:toronto`) in `place_ids`. The posted strings stay in `locations_raw` for display. Matching compares ids, never free text.
- **Foreign keys:** every FK column has an index (Postgres doesn't create one automatically), and every FK states its `ON DELETE` behaviour.
- **Extensions and schemas:** the first migration is hand-written and runs `CREATE EXTENSION vector`. graphile-worker installs and owns the `graphile_worker` schema. Drizzle is configured with `schemaFilter: ["public"]` so it never diffs or drops it. The crawler waits for `graphile_worker.add_job` to exist before its first crawl.

### 3.1 Companies, crawling and jobs

```sql
CREATE EXTENSION IF NOT EXISTS vector;

-- ───────────── Companies and crawling ─────────────

CREATE TABLE companies (
  id text PRIMARY KEY,
  name text NOT NULL,
  ats_type text NOT NULL CHECK (ats_type IN ('greenhouse','lever','ashby','smartrecruiters','workable','workday','custom')),
  board_slug text NOT NULL,
  careers_url text,
  sectors text[] NOT NULL DEFAULT '{}',
  domain text,                        -- the employer's website, for its logo; set by seeds/load.ts
  enabled boolean NOT NULL DEFAULT true,
  etag text,
  last_crawled_at timestamptz,
  last_status text CHECK (last_status IN ('ok','not_modified','not_found','error')),
  consecutive_failures int NOT NULL DEFAULT 0 CHECK (consecutive_failures >= 0),
  crawl_lease_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (ats_type, board_slug)
);
CREATE INDEX companies_due_idx ON companies (last_crawled_at NULLS FIRST) WHERE enabled;

CREATE TABLE crawl_runs (
  id text PRIMARY KEY,
  trigger text NOT NULL CHECK (trigger IN ('schedule','admin','retry')),
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  companies int NOT NULL DEFAULT 0,
  not_modified int NOT NULL DEFAULT 0,
  jobs_new int NOT NULL DEFAULT 0,
  jobs_updated int NOT NULL DEFAULT 0,
  jobs_closed int NOT NULL DEFAULT 0,
  errors int NOT NULL DEFAULT 0
);
CREATE INDEX crawl_runs_started_idx ON crawl_runs (started_at);

CREATE TABLE crawl_results (
  crawl_run_id text NOT NULL REFERENCES crawl_runs(id) ON DELETE CASCADE,
  company_id text NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('ok','not_modified','not_found','error')),
  http_status smallint,
  jobs_seen int NOT NULL DEFAULT 0,
  duration_ms int NOT NULL,
  error text,
  raw_blob_key text,
  PRIMARY KEY (crawl_run_id, company_id)
);
CREATE INDEX crawl_results_company_idx ON crawl_results (company_id);

-- ───────────── Jobs ─────────────

CREATE TABLE jobs (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
  external_id text NOT NULL,
  title text NOT NULL,
  description_md text NOT NULL,
  apply_url text NOT NULL,

  -- crawler-owned (deterministic)
  place_ids text[] NOT NULL DEFAULT '{}',
  locations_raw text[] NOT NULL DEFAULT '{}',
  country_codes text[] NOT NULL DEFAULT '{}',
  work_mode text NOT NULL CHECK (work_mode IN ('onsite','hybrid','remote','unknown')),
  rule_type text NOT NULL CHECK (rule_type IN ('summer_internship','placement','spring_week','off_cycle_internship','coop','graduate_scheme','apprenticeship','other_early_careers','not_early_careers')),
  rule_type_confidence real NOT NULL CHECK (rule_type_confidence BETWEEN 0 AND 1),
  salary_min_minor bigint CHECK (salary_min_minor >= 0),
  salary_max_minor bigint CHECK (salary_max_minor >= 0),
  salary_currency text CHECK (salary_currency IN ('GBP','USD','CAD')),
  salary_period text CHECK (salary_period IN ('year','month','week','day','hour')),
  posted_at timestamptz,
  closes_at timestamptz,
  rolling boolean NOT NULL DEFAULT false,

  -- worker-owned (LLM enrichment)
  llm_type text CHECK (llm_type IN ('summer_internship','placement','spring_week','off_cycle_internship','coop','graduate_scheme','apprenticeship','other_early_careers','not_early_careers')),
  start_season text,
  duration_months smallint CHECK (duration_months BETWEEN 1 AND 36),
  coop_term_lengths smallint[] NOT NULL DEFAULT '{}',
  eligible_years text[] NOT NULL DEFAULT '{}'
    CHECK (eligible_years <@ ARRAY['first','penultimate','final','graduate','placement_year']::text[]),
  grad_year_min smallint CHECK (grad_year_min BETWEEN 2000 AND 2100),
  grad_year_max smallint CHECK (grad_year_max BETWEEN 2000 AND 2100),
  degree_reqs jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(degree_reqs) = 'array'),
  right_to_work text NOT NULL DEFAULT 'unknown'
    CHECK (right_to_work IN ('required','sponsorship_available','student_visa_ok','unknown')),
  skills text[] NOT NULL DEFAULT '{}',
  summary text,                       -- enrichment: requirements and eligibility, at most 120 words, for reranking

  -- the one value matching uses; rules win when confident, else the LLM, else rules
  opportunity_type text GENERATED ALWAYS AS (
    CASE WHEN rule_type_confidence >= 0.8 OR llm_type IS NULL THEN rule_type ELSE llm_type END
  ) STORED,

  -- lifecycle
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed')),
  closed_at timestamptz,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  missed_crawls int NOT NULL DEFAULT 0 CHECK (missed_crawls >= 0),

  -- dedup and pipeline state
  dedup_key text NOT NULL,
  content_hash text NOT NULL,
  simhash bigint NOT NULL,
  duplicate_of text REFERENCES jobs(id) ON DELETE SET NULL,
  enriched_hash text,
  embedded_hash text,
  raw_blob_key text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),

  UNIQUE (company_id, external_id),
  CONSTRAINT jobs_salary_ck CHECK (
    (salary_min_minor IS NULL AND salary_max_minor IS NULL)
    OR (salary_currency IS NOT NULL AND salary_period IS NOT NULL
        AND (salary_min_minor IS NULL OR salary_max_minor IS NULL OR salary_min_minor <= salary_max_minor))),
  CONSTRAINT jobs_grad_year_ck CHECK (grad_year_min IS NULL OR grad_year_max IS NULL OR grad_year_min <= grad_year_max),
  CONSTRAINT jobs_closed_ck CHECK ((status = 'closed') = (closed_at IS NOT NULL)),
  CONSTRAINT jobs_not_self_dup_ck CHECK (duplicate_of IS NULL OR duplicate_of <> id)
);
CREATE INDEX jobs_open_type_idx ON jobs (opportunity_type, closes_at) WHERE status = 'open' AND duplicate_of IS NULL;
CREATE INDEX jobs_open_countries_gin ON jobs USING gin (country_codes) WHERE status = 'open';
CREATE INDEX jobs_open_places_gin ON jobs USING gin (place_ids) WHERE status = 'open';
CREATE INDEX jobs_closes_idx ON jobs (closes_at) WHERE status = 'open' AND closes_at IS NOT NULL;
CREATE INDEX jobs_dedup_idx ON jobs (dedup_key);
CREATE INDEX jobs_duplicate_of_idx ON jobs (duplicate_of) WHERE duplicate_of IS NOT NULL;
CREATE INDEX jobs_closed_at_idx ON jobs (closed_at) WHERE status = 'closed';

-- Only open, non-duplicate, early-careers jobs have a row here. Closing a job deletes it.
CREATE TABLE job_embeddings (
  job_id text PRIMARY KEY REFERENCES jobs(id) ON DELETE CASCADE,
  model text NOT NULL,
  content_hash text NOT NULL,
  embedding vector(384) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX job_embeddings_hnsw ON job_embeddings USING hnsw (embedding vector_cosine_ops);

CREATE TABLE enrichment_cache (
  content_hash text NOT NULL,
  model_version text NOT NULL,
  result jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (content_hash, model_version)
);
CREATE INDEX enrichment_cache_created_idx ON enrichment_cache (created_at);
```

### 3.2 Users, matches, applications, notifications

Auth tables (`user`, `session`, `account`, `verification`) come from the Better Auth Drizzle schema, with the admin plugin adding `user.role`.

```sql
-- ───────────── Users ─────────────

CREATE TABLE cv_files (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  blob_key text NOT NULL,
  sha256 text NOT NULL,
  size_bytes int NOT NULL CHECK (size_bytes BETWEEN 1 AND 5242880),
  text_blob_key text,
  status text NOT NULL DEFAULT 'uploaded' CHECK (status IN ('uploaded','parsed','needs_ocr','failed')),
  uploaded_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, sha256)
);
CREATE INDEX cv_files_user_idx ON cv_files (user_id, uploaded_at DESC);

CREATE TABLE profiles (
  user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  profile jsonb NOT NULL CHECK (jsonb_typeof(profile) = 'object'),
  profile_hash text NOT NULL,
  confirmed_at timestamptz,
  source_cv_id text REFERENCES cv_files(id) ON DELETE SET NULL,
  year_of_study text CHECK (year_of_study IN ('first','penultimate','final','graduate')),
  grad_year smallint CHECK (grad_year BETWEEN 2000 AND 2100),
  target_countries text[] NOT NULL CHECK (cardinality(target_countries) >= 1 AND target_countries <@ ARRAY['GB','US','CA']::text[]),
  needs_sponsorship_in text[] NOT NULL DEFAULT '{}' CHECK (needs_sponsorship_in <@ ARRAY['GB','US','CA']::text[]),
  wanted_types text[] NOT NULL CHECK (cardinality(wanted_types) >= 1),
  place_ids text[] NOT NULL DEFAULT '{}',
  remote_ok boolean NOT NULL DEFAULT true,
  sectors text[] NOT NULL DEFAULT '{}',
  embedding vector(384),
  embedding_model text,
  mode text NOT NULL DEFAULT 'scan' CHECK (mode IN ('scan','assist','auto')),
  daily_apply_cap smallint NOT NULL DEFAULT 5 CHECK (daily_apply_cap BETWEEN 0 AND 25),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profiles_embedding_ck CHECK ((embedding IS NULL) = (embedding_model IS NULL))
);
CREATE INDEX profiles_countries_gin ON profiles USING gin (target_countries) WHERE confirmed_at IS NOT NULL;
CREATE INDEX profiles_types_gin ON profiles USING gin (wanted_types) WHERE confirmed_at IS NOT NULL;

-- Derived and recomputable: match_user may rewrite or delete rows at any time.
-- User intent (saves, thumbs, dismissals) lives in its own tables so recomputing never loses it.
CREATE TABLE matches (
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  job_id text NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  vector_score real NOT NULL CHECK (vector_score BETWEEN -1 AND 1),
  skill_score real NOT NULL CHECK (skill_score BETWEEN 0 AND 1),
  recency_score real NOT NULL CHECK (recency_score BETWEEN 0 AND 1),
  hybrid_score real NOT NULL,
  llm_score smallint CHECK (llm_score BETWEEN 0 AND 100),
  reasons jsonb CHECK (reasons IS NULL OR jsonb_typeof(reasons) = 'object'),
  profile_hash text NOT NULL,
  model_version text,
  created_at timestamptz NOT NULL DEFAULT now(),
  notified_at timestamptz,
  PRIMARY KEY (user_id, job_id),
  CONSTRAINT matches_reranked_ck CHECK ((llm_score IS NULL) = (reasons IS NULL))
);
CREATE INDEX matches_user_rank_idx ON matches (user_id, llm_score DESC NULLS LAST, hybrid_score DESC);
CREATE INDEX matches_user_hybrid_idx ON matches (user_id, hybrid_score DESC);
CREATE INDEX matches_job_idx ON matches (job_id);
CREATE INDEX matches_unnotified_idx ON matches (user_id) WHERE notified_at IS NULL AND llm_score IS NOT NULL;

-- Contains LLM text about the user, so it is personal data and cascades with the user.
CREATE TABLE rerank_cache (
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  profile_hash text NOT NULL,
  content_hash text NOT NULL,
  model_version text NOT NULL,
  result jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, profile_hash, content_hash, model_version)
);
CREATE INDEX rerank_cache_created_idx ON rerank_cache (created_at);

CREATE TABLE match_feedback (
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  job_id text NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  signal smallint NOT NULL CHECK (signal IN (-1, 1)),
  reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, job_id)
);
CREATE INDEX match_feedback_job_idx ON match_feedback (job_id);

CREATE TABLE saved_jobs (
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  job_id text NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, job_id)
);
CREATE INDEX saved_jobs_job_idx ON saved_jobs (job_id);

-- ───────────── Applications ─────────────

CREATE TABLE applications (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  job_id text NOT NULL REFERENCES jobs(id) ON DELETE RESTRICT,
  mode text NOT NULL CHECK (mode IN ('manual','assist','auto')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN (
    'draft','verifying','generating','awaiting_approval','submitting',
    'submitted','needs_human','failed','job_closed','expired')),
  attempt smallint NOT NULL DEFAULT 1 CHECK (attempt >= 1),
  cover_letter_key text,
  tailored_cv_key text,
  answers jsonb CHECK (answers IS NULL OR jsonb_typeof(answers) = 'array'),
  grounding jsonb,
  screenshot_keys text[] NOT NULL DEFAULT '{}',
  error text,
  approval_expires_at timestamptz,
  approved_at timestamptz,
  submitted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, job_id),
  CONSTRAINT applications_submitted_ck CHECK ((status = 'submitted') = (submitted_at IS NOT NULL))
);
CREATE INDEX applications_user_created_idx ON applications (user_id, created_at DESC);
CREATE INDEX applications_job_idx ON applications (job_id);
CREATE INDEX applications_awaiting_idx ON applications (approval_expires_at) WHERE status = 'awaiting_approval';

CREATE TABLE application_events (
  id text PRIMARY KEY,
  application_id text NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  type text NOT NULL,
  from_status text,
  to_status text,
  data jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX application_events_app_idx ON application_events (application_id, created_at);

-- ───────────── Notifications and LLM usage ─────────────

CREATE TABLE notifications (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('digest','deadline_7d','deadline_1d','application_update')),
  dedup_key text NOT NULL,
  job_id text REFERENCES jobs(id) ON DELETE SET NULL,
  provider_message_id text,
  sent_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, dedup_key)
);
CREATE INDEX notifications_sent_idx ON notifications (sent_at);

CREATE TABLE llm_calls (
  id text PRIMARY KEY,
  user_id text REFERENCES "user"(id) ON DELETE SET NULL,
  feature text NOT NULL,
  model text NOT NULL,
  prompt_version text NOT NULL,
  input_tokens int NOT NULL CHECK (input_tokens >= 0),
  output_tokens int NOT NULL CHECK (output_tokens >= 0),
  cost_micro_usd bigint NOT NULL DEFAULT 0 CHECK (cost_micro_usd >= 0),
  latency_ms int NOT NULL,
  ok boolean NOT NULL,
  cache_hit boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX llm_calls_created_idx ON llm_calls (created_at);
CREATE INDEX llm_calls_feature_idx ON llm_calls (feature, created_at);
CREATE INDEX llm_calls_user_idx ON llm_calls (user_id) WHERE user_id IS NOT NULL;
```

### 3.3 Column ownership and concurrency rules

Two processes in two languages write to the same tables, so each column has one owner and every write that can race has a guard.

| Rule                            | Detail                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Crawler owns                    | `companies` crawl state. On `jobs`: identity, text, `place_ids`, `locations_raw`, `country_codes`, `work_mode`, `rule_type`, `rule_type_confidence`, salary, dates, lifecycle, dedup and hash columns. Its upsert (`ON CONFLICT (company_id, external_id) DO UPDATE`) lists these columns explicitly and never touches worker-owned ones.                                |
| Worker owns                     | On `jobs`: `llm_type`, every enrichment column, `enriched_hash`, `embedded_hash`. All of `job_embeddings`, `matches` and the caches.                                                                                                                                                                                                                                     |
| `opportunity_type` is generated | A stored generated column: the rule result if its confidence is at least 0.8 or the LLM hasn't run yet, otherwise the LLM result. In v0.2 the crawler and the LLM wrote the same column, so every crawl reset the LLM's answer.                                                                                                                                          |
| Stale enrichment guard          | `job_enrich` and `job_embed` write with `WHERE id = $1 AND content_hash = $2`. If the posting changed during the LLM call, the write updates 0 rows and the newer task, already queued by the crawler, handles it.                                                                                                                                                       |
| Crawl lease                     | Scheduled and admin crawls claim companies with a `MATERIALIZED` CTE using `FOR UPDATE SKIP LOCKED`, and set `crawl_lease_until = now() + interval '10 minutes'`, so a company is never crawled twice at once. The CTE has to be `MATERIALIZED`. Written as `WHERE id IN (SELECT ... LIMIT 6 FOR UPDATE SKIP LOCKED)`, Postgres re-ran the subquery and claimed 11 rows. |
| Closing and reopening           | Closing a job (`missed_crawls >= 3`) sets `status = 'closed'` and `closed_at`, deletes its `job_embeddings` row and sets `embedded_hash = NULL`, all in one transaction. If the job reappears, the crawler reopens it and, when `enriched_hash = content_hash`, enqueues `job_embed` directly.                                                                           |
| What gets embedded              | Only open, non-duplicate jobs where `opportunity_type <> 'not_early_careers'`. This keeps the vector index to the 10–20k rows matching can return and avoids paying to embed jobs nobody will match.                                                                                                                                                                     |
| Application state machine       | Every transition is `UPDATE applications SET status = $next ... WHERE id = $1 AND status = $expected RETURNING id`. Zero rows means another worker already moved it, and the task exits without side effects. The same transaction inserts an `application_events` row (`from_status`, `to_status`) and the next `add_job`.                                              |
| Retrying an application         | `UNIQUE (user_id, job_id)` stays. Retrying a `failed`, `needs_human` or `expired` application resets it to `draft` and increments `attempt`. History is in `application_events`.                                                                                                                                                                                         |
| Daily apply cap                 | Creating an auto application locks the profile (`SELECT ... FROM profiles WHERE user_id = $1 FOR UPDATE`), counts today's applications, and inserts, in one transaction. Without the lock, two concurrent requests can both pass the count.                                                                                                                              |
| Derived data vs user intent     | `matches` is derived; `match_user` may rewrite or prune it at any time. Everything the user did lives in `match_feedback`, `saved_jobs` and `applications`, so recomputing matches never loses it. A thumbs-down excludes that job from future matching.                                                                                                                 |
| Notifications are idempotent    | `notifications` has `UNIQUE (user_id, dedup_key)` with keys like `digest:2026-11-20` and `deadline_1d:{jobId}`. The task inserts the row before sending; a conflict means it was already sent.                                                                                                                                                                           |

### 3.4 Vector search

pgvector's HNSW index applies `WHERE` filters after the index scan. With the default settings (`hnsw.ef_search = 40`, iterative scan off) and a filter keeping about 10% of rows, the matching query asked for 200 jobs and got 4 back. Rules:

- The matching query runs in a transaction with `SET LOCAL hnsw.iterative_scan = relaxed_order` and `SET LOCAL hnsw.ef_search = 400`. With these, the same test returned all 200. `relaxed_order` can return rows slightly out of order, so the query selects into a `MATERIALIZED` CTE and sorts again outside it (§7.2).
- The query vector must be a bound parameter (`$1`), not a column from a join. Postgres only uses the HNSW index when the `ORDER BY` operand is a constant or parameter, so `match_user` loads the profile embedding first and then runs the query.
- At launch scale (under 20k embedded jobs, per §3.3) the planner usually picks an exact scan, which is correct and fast. The settings matter once the data grows enough for the index to be used.
- The embedding dimension is part of the column type, so changing the embedding model means a new column or table plus a backfill. `job_embeddings.model` and `profiles.embedding_model` record which model made each vector, and matching only compares vectors from the same model.

### 3.5 Personal data and deletion

Deleting a `user` row cascades to every table holding their data: `cv_files`, `profiles`, `matches`, `rerank_cache`, `match_feedback`, `saved_jobs`, `applications` (and through it `application_events`) and `notifications`. `rerank_cache` carries `user_id` because its LLM text describes the user, which makes it personal data. `llm_calls.user_id` is set to `NULL`, so cost history survives without identifying anyone. The same request deletes the user's R2 objects under `cv/`, `cv-text/`, `letters/`, `tailored-cv/` and `screenshots/` before deleting the row.

`applications.job_id` is `ON DELETE RESTRICT`: a job someone applied to can be closed but never deleted.

### 3.6 Growth and retention

| Table                              | Expected size                                       | Retention (`retention_sweep`)                                                                                   |
| ---------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `jobs`                             | 100–150k rows across all countries, about 5 KB each | Closed jobs with no applications, saves or feedback are deleted 365 days after `closed_at`. Revisit at 1M rows. |
| `job_embeddings`                   | Under 20k rows, about 6 KB each                     | Kept in step with open jobs (§3.3).                                                                             |
| `crawl_runs`, `crawl_results`      | About 5k results per run, 8 runs a day              | Runs older than 30 days are deleted; results cascade.                                                           |
| `matches`                          | Up to 200 per confirmed user                        | Pruned to the current top 200 on each `match_user`. Rows for closed jobs are deleted nightly.                   |
| `enrichment_cache`, `rerank_cache` | Grows with content and users                        | 90 days.                                                                                                        |
| `llm_calls`, `notifications`       | A few rows per user per day                         | 180 days.                                                                                                       |
| `cv_files`                         | 1–3 per user                                        | Superseded CVs (not the profile's `source_cv_id`) are deleted after 30 days, with their R2 objects.             |

### 3.7 Opportunity types

One shared list across regions. Some types are mostly regional (spring weeks and placements are UK, co-ops are Canadian, new-grad is the US/CA term for graduate roles), but the matcher treats them all the same way.

| Value                  | Meaning                                            | Typical signals                                                                        |
| ---------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `summer_internship`    | 8–12 weeks, usually penultimate year               | "summer intern", "summer analyst"                                                      |
| `placement`            | 9–15 month industrial placement / year in industry | "placement", "industrial placement", "year in industry", "sandwich"                    |
| `spring_week`          | Insight or spring programme, usually first year    | "spring week", "spring insight", "insight programme"                                   |
| `off_cycle_internship` | Internship outside summer                          | "off-cycle", "autumn/winter intern"                                                    |
| `coop`                 | Co-op work term, 4–16 months (mainly CA)           | "co-op", "coop", "work term"                                                           |
| `graduate_scheme`      | Full-time graduate programme or new-grad role      | "graduate scheme", "graduate programme", "new grad", "university grad", "early career" |
| `apprenticeship`       | Degree or higher apprenticeship                    | "apprentice", "degree apprenticeship"                                                  |
| `other_early_careers`  | Early-careers role that fits none of the above     |                                                                                        |
| `not_early_careers`    | Experienced hire; excluded from matching           |                                                                                        |

### 3.8 Schema tests

These run in CI against the migrated database (`packages/db/test/schema.test.ts`, Postgres service container). Each one was checked against the DDL above:

| Test                         | Expectation                                                                                                                                                                                                                                          |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Generated `opportunity_type` | A low-confidence rule type plus an LLM type yields the LLM type, and still does after the crawler's upsert runs again.                                                                                                                               |
| Constraints reject bad data  | Unknown ATS type, salary min above max, salary without currency, `closed` without `closed_at`, unknown eligible year, a job marked as its own duplicate, feedback signal outside ±1, duplicate notification key, deleting a job with an application. |
| SimHash lookup               | `bit_count((simhash # $1)::bit(64)) <= 3` finds near-duplicates within a company.                                                                                                                                                                    |
| Funnel query                 | Returns only allowed opportunity types and countries, and returns the full `LIMIT` with the index forced on (`enable_seqscan = off`).                                                                                                                |
| User deletion                | Deleting a user leaves 0 rows in every personal table, anonymises `llm_calls`, and keeps the job rows.                                                                                                                                               |
| State-machine CAS            | Two identical status transitions: the first updates 1 row, the second 0.                                                                                                                                                                             |
| Crawl lease                  | Two consecutive claims with `LIMIT 6` over 11 companies return 6 and 5, with no overlap.                                                                                                                                                             |

### 3.9 Blob key layout (R2 bucket `tadpole-blobs`, `tadpole-blobs-dev` for local)

```
raw/{ats}/{board_slug}/{yyyy-mm-dd}/{crawl_run_id}.json.gz
cv/{user_id}/{cv_id}.pdf
cv-text/{user_id}/{cv_id}.txt
letters/{user_id}/{application_id}.md
tailored-cv/{user_id}/{application_id}.pdf
screenshots/{user_id}/{application_id}/{step}.png
backups/postgres/...                     (written by Dokploy)
```

---

## 4. Domain types (`packages/schema`)

Zod schemas are the TS source of truth. Go has hand-written structs for the few shapes it touches (job payloads), checked by a contract test against `packages/schema/json/*.json` generated with `z.toJSONSchema`.

```ts
export const Country = z.enum(["GB", "US", "CA"]);

// Per-country status. Values are coarse on purpose: the product filters on them, it never advises on them.
export const WorkAuth = z.discriminatedUnion("country", [
  z.object({
    country: z.literal("GB"),
    status: z.enum(["citizen_or_settled", "student_visa", "graduate_visa", "needs_sponsorship"]),
  }),
  z.object({
    country: z.literal("US"),
    status: z.enum(["citizen_or_pr", "f1_student", "needs_sponsorship"]),
  }),
  z.object({ country: z.literal("CA"), status: z.enum(["citizen_or_pr", "study_permit", "needs_permit"]) }),
]);
export const YearOfStudy = z.enum(["first", "penultimate", "final", "graduate"]);

export const Profile = z.object({
  education: z.array(
    z.object({
      id: z.string(),
      institution: z.string(),
      course: z.string(),
      qualification: z.string(), // BSc, MEng, A-levels, ...
      startYear: z.number().int().nullable(),
      expectedEnd: z.string().nullable(), // "2027-06"
      courseLengthYears: z.number().int().nullable(), // 3, 4 (Scotland/integrated masters/US), 5
      hasPlacementYear: z.boolean(), // UK
      coopProgram: z.boolean(), // CA (Waterloo etc.)
      predictedOrAchieved: z.string().nullable(), // "2:1", "First", "AAA", "3.8 GPA"
    }),
  ),
  yearOfStudy: YearOfStudy.nullable(), // derived from education, user can override
  gradYear: z.number().int().nullable(),
  skills: z.array(z.object({ name: z.string(), evidence: z.array(z.string()) })), // evidence = item ids
  experience: z.array(
    z.object({
      id: z.string(),
      org: z.string(),
      role: z.string(),
      start: z.string().nullable(),
      end: z.string().nullable(),
      bullets: z.array(z.string()),
    }),
  ),
  projects: z.array(
    z.object({ id: z.string(), name: z.string(), bullets: z.array(z.string()), links: z.array(z.url()) }),
  ),
  preferences: z.object({
    opportunityTypes: z.array(OpportunityType),
    targetCountries: z.array(Country).min(1),
    locations: z.array(z.string()), // cities/regions, or "Anywhere in {country}"
    remoteOk: z.boolean(),
    sectors: z.array(z.string()),
    workAuth: z.array(WorkAuth), // one entry per target country
    coopTermLengths: z.array(z.number().int()), // CA only, empty otherwise
    minSalary: z
      .object({
        amount: z.number().int(),
        currency: z.enum(["GBP", "USD", "CAD"]),
        period: z.enum(["year", "hour"]),
      })
      .nullable(),
  }),
});
```

Every evidence-bearing item has a stable `id`. Cover-letter grounding (§7.3) checks claims against these ids.

### Job payloads (graphile-worker tasks)

Task names use underscores (`job_enrich`), not dots: graphile-worker's crontab parser rejects dots in task identifiers.

| Task                                                  | Payload                  | Added by                               | job_key                        |
| ----------------------------------------------------- | ------------------------ | -------------------------------------- | ------------------------------ |
| `job_enrich`                                          | `{ jobId, contentHash }` | crawler (Go)                           | `enrich:{jobId}`               |
| `job_embed`                                           | `{ jobId, contentHash }` | worker                                 | `embed:{jobId}`                |
| `match_job`                                           | `{ jobId }`              | worker                                 | `match-job:{jobId}`            |
| `match_user`                                          | `{ userId }`             | web (profile confirmed/edited), cron   | `match-user:{userId}`          |
| `rerank_user`                                         | `{ userId }`             | worker (`match_job`), run at 05:00 UTC | `rerank:{userId}`              |
| `profile_build`                                       | `{ userId, cvId }`       | web (CV upload)                        | `profile:{cvId}`               |
| `apply_verify` / `apply_generate` / `apply_submit`    | `{ applicationId }`      | web, worker                            | `apply:{applicationId}:{step}` |
| `digest_daily`, `alerts_deadlines`, `retention_sweep` | `{}`                     | crontab                                |                                |

A `job_key` replaces a pending job with the same key, so a job edited three times before enrichment runs is enriched once.

---

## 5. `services/crawler` (Go)

The Go service is a single long-running binary. It is the only writer of `companies` crawl state and the deterministic columns of `jobs`.

### 5.1 Layout

```
services/crawler/
├── cmd/crawler/main.go          flags/env, wiring, graceful shutdown
├── internal/
│   ├── config/                  env parsing
│   ├── scheduler/               ticker; picks due companies; one crawl_run per tick
│   ├── fetch/                   http.Client, UA, timeouts, gzip, ETag, robots.txt cache, retry with jitter
│   ├── ratelimit/               per-host limiter (golang.org/x/time/rate), map guarded by mutex
│   ├── source/
│   │   ├── source.go            type Source interface { Fetch(ctx, slug, etag string) (Result, error) }
│   │   ├── greenhouse.go
│   │   ├── lever.go
│   │   ├── ashby.go
│   │   ├── workday.go           (M2, §5.5)
│   │   ├── workable.go          (M5)
│   │   ├── smartrecruiters.go   (M5)
│   │   └── testdata/
│   ├── normalize/
│   │   ├── normalize.go         Result → []NormalizedJob
│   │   ├── html2md.go
│   │   ├── opptype.go           title/description rules → opportunity_type + confidence
│   │   ├── location/            one gazetteer per country (GB cities/regions, US states, CA provinces),
│   │   │                        "Remote (UK)", "Remote - US", "Toronto, ON", country codes
│   │   ├── salary.go            "£25,000 - £30,000 per annum", "$45/hr", "CA$7,000/month", pro-rata
│   │   ├── dates.go             closing date phrases, "rolling"
│   │   └── dedup.go             dedup_key, content_hash, simhash
│   ├── store/
│   │   ├── queries.sql          sqlc input
│   │   ├── db/                  sqlc output (pgx/v5)
│   │   └── store.go             upsert in one tx per company, enqueue via add_job
│   ├── blob/                    R2 via aws-sdk-go-v2
│   └── server/                  /healthz, /metrics (Prometheus), POST /admin/crawl
├── sqlc.yaml                    schema: ../../packages/db/migrations
├── Dockerfile                   golang:1.27 build → distroless/static, non-root
└── go.mod
```

### 5.2 Crawl loop

1. Every `CRAWL_INTERVAL` (default 3h) the scheduler creates a `crawl_runs` row and claims enabled companies whose `last_crawled_at` is older than the interval, using the crawl lease (§3.3). Companies with `consecutive_failures >= 5` are retried once a day.
2. A worker pool (`errgroup` with `SetLimit(CRAWL_CONCURRENCY)`, default 16) processes companies. Each request waits on the limiter for its host (default 2 req/s per host, burst 4).
3. `Source.Fetch` sends `If-None-Match`. On 304 the store bumps `last_seen_at` for that company's open jobs and stops.
4. Raw response → gzip → R2 under `raw/...`.
5. `normalize` → jobs. In one transaction per company: upsert by `(company_id, external_id)` writing only crawler-owned columns (§3.3), reset `missed_crawls` for seen jobs, increment it for unseen open jobs, and close jobs at `missed_crawls >= 3` (which also deletes their embeddings). A job is a duplicate when another open job at the same company has the same `dedup_key` (normalized title plus posted location text, not place ids, which are only country-level outside the UK) and a SimHash within Hamming distance 3. The earliest `first_seen_at` is canonical. When a canonical job closes, its duplicates are released.
6. In the same transaction, for each new, changed, reopened or released job that passes the enrichment policy, add `job_enrich` when `content_hash IS DISTINCT FROM enriched_hash`, otherwise `job_embed` if it has no current embedding:
   `SELECT graphile_worker.add_job('job_enrich', json_build_object('jobId', $1, 'contentHash', $2), job_key => 'enrich:' || $1)`.
   Enqueuing inside the transaction means a job is never written without its follow-up task. Unchanged jobs are never re-enqueued, so a job whose enrichment fails permanently is not retried every crawl; changing the policy needs a one-off backfill.

**Enrichment policy (cost control).** Every job is stored, but only jobs that a user could match are sent to the LLM: `rule_type <> 'not_early_careers'` (no early-careers wording in the title or description) and at least one country in `ENABLED_REGIONS`. On the first real crawl this was 107 of 10,450 jobs. Duplicates are never enriched.
7. Write a `crawl_results` row, clear `crawl_lease_until`, update the `crawl_runs` counters and Prometheus metrics (`crawl_requests_total{ats,status}`, `crawl_duration_seconds`, `jobs_upserted_total`).

`SIGTERM` cancels the root context, stops scheduling, and lets in-flight companies finish within a 30s grace period.

`POST /admin/crawl { companyIds?: [] }` runs an immediate crawl. It requires `Authorization: Bearer $CRAWLER_ADMIN_TOKEN` and is reachable only on the internal network.

### 5.3 Opportunity-type rules

Case-insensitive, word-bounded patterns on the title first, then the description:

| Pattern (examples)                                                         | Type                 | Confidence (title / description) |
| -------------------------------------------------------------------------- | -------------------- | -------------------------------- |
| `spring (week\|insight)`, `insight (week\|programme\|day)`                 | spring_week          | 1.0 / 0.6                        |
| `(industrial \|year in industry\|sandwich )?placement`, `year in industry` | placement            | 1.0 / 0.6                        |
| `summer (intern\|analyst\|associate\|internship)`                          | summer_internship    | 1.0 / 0.6                        |
| `off-?cycle`, `(autumn\|winter\|spring) intern`                            | off_cycle_internship | 1.0 / 0.6                        |
| `intern(ship)?`                                                            | summer_internship    | 0.8 / 0.5                        |
| `graduate (scheme\|programme\|program)`, `grad scheme`                     | graduate_scheme      | 1.0 / 0.6                        |
| `(degree \|higher )?apprentice(ship)?`                                     | apprenticeship       | 1.0 / 0.6                        |
| `co-?op`, `work term`                                                      | coop                 | 1.0 / 0.6                        |
| `new grad`, `university grad(uate)?`, `early career`                       | graduate_scheme      | 0.9 / 0.5                        |
| `senior\|lead\|principal\|staff\|manager\|head of` with no match above     | not_early_careers    | 0.9                              |

Anything under 0.8 is decided by the LLM in `job_enrich`. Ordering matters: "Summer Placement" resolves to placement only if the description also mentions 9+ months, so it is marked 0.7 and sent to the LLM.

### 5.4 Politeness

- `User-Agent: tadpole-bot/0.1 (+https://tadpole.work/bot)`; the `/bot` page explains what is crawled and gives a contact address.
- Public ATS JSON APIs only. robots.txt is checked for any HTML fetch (custom career pages, M7).
- No LinkedIn, Indeed, Bright Network, RateMyPlacement, Gradcracker or other aggregators.

### 5.5 Workday (M2)

Moved up from M7 because most UK spring weeks (banks, the Big 4, asset managers) are on Workday, and launch must not leave first years unserved (PRODUCT.md, "Who launch actually serves"). Ingestion only: tadpole never applies through Workday.

- `board_slug` is `tenant/dc/site`, from the careers URL `https://<tenant>.<dc>.myworkdayjobs.com/<site>` (for example `blackrock/wd1/BlackRock_Professional`).
- List: `POST https://<tenant>.<dc>.myworkdayjobs.com/wday/cxs/<tenant>/<site>/jobs` with `{"appliedFacets":{},"limit":20,"offset":N,"searchText":""}`, paging until `offset >= total`, capped at 100 pages.
- Detail: `GET .../wday/cxs/<tenant>/<site><externalPath>` gives the description, `startDate` (posted), `endDate` (closing date), the country's alpha-2 code and the apply URL.
- Cost control: details are fetched only for postings whose title has no seniority word (the `opptype.go` seniority list plus "vice president", "VP", "executive director", "managing director") and already classifies as early careers from the title alone. Other postings are stored from the list alone, with no description, and are classified `not_early_careers` as usual. Without the title rule, the 14 seeded boards cost about 13,000 requests a crawl, which the shared 0.5 req/s budget can't fit in the 3-hour interval.
- Every request, list or detail, waits on the per-host limiter for the tenant's host, so one company's crawl is many requests at 2 req/s.
- The API has no ETags, so a Workday board never returns 304. Unchanged jobs are still not re-enqueued, because `content_hash` is compared (§5.2 step 6).
- The raw payload stored in R2 is `{"pages": [...], "details": {externalPath: {...}}}`.

---

## 6. `apps/worker` (TypeScript)

graphile-worker runner with tasks in `src/tasks/*.ts`. Each task parses its payload with Zod; a parse failure is logged and the job is completed (not retried).

```
apps/worker/
├── src/
│   ├── index.ts               runner, crontab, concurrency, graceful shutdown
│   ├── crontab                 schedules (below)
│   └── tasks/
│       ├── job_enrich.ts      cache lookup → LLM JobEnrichment → update jobs → add job_embed
│       ├── job_embed.ts       batch-friendly embed → job_embeddings → add match_job
│       ├── match_job.ts       users whose filters pass → score → queue rerank_user if it enters the top list
│       ├── match_user.ts      full funnel for one user (§7.2)
│       ├── profile_build.ts   PDF text (unpdf) → LLM Profile → profiles (unconfirmed)
│       ├── apply_*.ts         §8
│       ├── digest_daily.ts
│       ├── alerts_deadlines.ts
│       └── retention_sweep.ts
├── Dockerfile
└── package.json
```

Crontab:

```
0 7 * * *    digest_daily        # new reranked matches above threshold, one email per user
0 8 * * *    alerts_deadlines    # matched or saved jobs closing within 7 days and 1 day
0 3 * * *    retention_sweep     # §10
```

Concurrency: 4 by default. LLM-bound tasks share a per-provider limiter inside `@tadpole/llm` so a burst of new jobs cannot exhaust API rate limits.

---

## 7. Profiles, matching, letters

### 7.1 Profile build

1. `web` validates the upload (PDF only by magic bytes, ≤ 5 MB, Turnstile token), stores it in R2, inserts `cv_files`, adds `profile_build`.
2. The task extracts text with `unpdf`. An empty text layer sets `needs_ocr`; the UI asks for a text-based PDF.
3. LLM extracts `Profile` with strict structured output. The task assigns ids to education, experience and project items, and derives `yearOfStudy` from start year, course length and placement year.
4. The user reviews and edits the profile in `/onboarding`. Confirming it sets `confirmed_at`, computes `profile_hash`, writes the profile embedding and `embedding_model`, and adds `match_user`.

### 7.2 Matching funnel (`packages/matching` + `match_user`)

One SQL query does hard filters and vector retrieval together. `match_user` loads the profile first and passes its embedding as `$1` (§3.4):

```sql
BEGIN;
SET LOCAL hnsw.iterative_scan = relaxed_order;
SET LOCAL hnsw.ef_search = 400;

WITH cand AS MATERIALIZED (
  SELECT j.id, e.embedding <=> $1 AS dist
  FROM job_embeddings e JOIN jobs j ON j.id = e.job_id
  WHERE e.model = $embedding_model
    AND j.status = 'open' AND j.duplicate_of IS NULL
    AND j.opportunity_type = ANY($wanted_types)
    AND (j.closes_at IS NULL OR j.closes_at > now())
    AND (cardinality(j.eligible_years) = 0 OR $year_of_study = ANY(j.eligible_years))
    AND (j.grad_year_min IS NULL OR $grad_year >= j.grad_year_min)
    AND (j.grad_year_max IS NULL OR $grad_year <= j.grad_year_max)
    AND j.country_codes && $target_countries
    AND NOT (j.right_to_work = 'required' AND j.country_codes <@ $needs_sponsorship_in)
    AND (j.place_ids && $place_ids OR ($remote_ok AND j.work_mode = 'remote'))
    AND NOT EXISTS (SELECT 1 FROM applications a WHERE a.user_id = $user AND a.job_id = j.id)
    AND NOT EXISTS (SELECT 1 FROM match_feedback f WHERE f.user_id = $user AND f.job_id = j.id AND f.signal = -1)
  ORDER BY e.embedding <=> $1
  LIMIT 200)
SELECT j.*, 1 - cand.dist AS vector_score
FROM cand JOIN jobs j ON j.id = cand.id
ORDER BY cand.dist;
COMMIT;
```

Jobs with an empty `country_codes` (location couldn't be parsed) never match. The crawler counts them in `jobs_unlocated_total` so gazetteer gaps show up on the dashboard.

Then in TS:

- **Hybrid score:** `0.6·vector + 0.3·skill_jaccard + 0.1·recency` (14-day half-life on `first_seen_at`). Weights in `packages/matching/weights.ts`.
- **Deadline boost** for display ordering only: jobs closing within 7 days are flagged, not re-scored.
- **Rerank top 40** with the LLM, cached in `rerank_cache` by `(user_id, profile_hash, content_hash, model_version)`. Output `{ score, matched[], gaps[], why }`. Uncached postings go up to 5 per call (`RERANK_BATCH`), so the profile and instructions are sent once per batch. Each posting is sent as its enrichment `summary` (about 120 words, written once per job by the jobs model), falling back to the first 6,000 characters of the description for jobs enriched before summaries existed. A posting the model leaves out stays unscored and is retried on the next run. Each call's cost is written to `llm_calls.cost_micro_usd` from the price table in `packages/llm/src/pricing.ts`.

Right-to-work rules are deliberately conservative: the filter only hides jobs that explicitly require an existing right to work from users who need sponsorship. Everything else shows, with the job's stated requirement visible. User-facing visa text links to the official source (GOV.UK, USCIS, IRCC) rather than giving advice.

Eligibility differs by region and lives in `packages/matching/eligibility/{gb,us,ca}.ts`: UK postings use year of study and placement year, US postings mostly use graduation year, Canadian co-ops use term length and whether the student is enrolled in a co-op programme.

Fan-out (`match_job`): select profiles whose denormalized columns pass the job's filters, and compute the hybrid score for that one job. If it enters the user's top list, queue `rerank_user` for the next 05:00 UTC with `job_key_mode = preserve_run_at`, so a day's new jobs share one batched rerank before `digest_daily` instead of costing one call each.

### 7.3 Cover letters and grounding (`packages/llm`)

- `generateLetter(profile, job, companyBlurb)` returns `{ paragraphs: [{ text, citations: profileItemId[] }] }`. Spelling and conventions follow the job's country (British for GB, American for US, Canadian for CA). One page, "Dear Hiring Manager" when no name is known.
- `verifyGrounding(letter, profile)` extracts each factual claim and checks it against the cited items. Unsupported claims are highlighted in the UI. Auto-apply refuses to send a letter with any unsupported claim.
- Prompts are versioned files `packages/llm/prompts/{name}.v{n}.md`. `model_version = "{name}@v{n}:{model}"`.
- Every call logs `{ feature, userId, model, inputTokens, outputTokens, latencyMs }` to a `llm_calls` table for cost tracking.

---

## 8. Modes and applying

### 8.1 Modes

- **Scan:** matches, deadlines and reasons. Apply links out; the user can mark a job as applied (`mode=manual`).
- **Assist:** Scan plus a cover letter, tailored CV and an answers sheet for the form's custom questions, generated on demand.
- **Auto:** the apply pipeline below. Approval on by default; `daily_apply_cap` enforced when the application is created. **Deferred:** not scheduled until Assist has real users (PRODUCT.md, Positioning). Employers flag bot submissions, so Auto is a risk to users' applications. The schema, task names and `apps/applybot` stub stay so the seam exists; no Auto UI ships before the decision.

Expect Assist to be the main mode in the UK. Many employers (especially banks and large firms on Workday or Oracle) add online tests or video interviews after the form, which auto-apply cannot and should not do.

### 8.2 Apply pipeline (graphile-worker tasks as a state machine)

```
draft
 └─ apply_verify    applybot POST /inspect → job closed? → job_closed
     └─ apply_generate   letter + grounding + tailored CV + answers for inspected fields
         └─ awaiting_approval    (user approves in /applications/[id] → web adds apply_submit)
             │                    expires after 72h → expired (retention_sweep)
             └─ apply_submit     re-verify open → applybot POST /apply → screenshots to R2
                 → submitted | needs_human | failed
```

Each task reads `applications.status`, refuses to run if the status is not the expected predecessor, and writes the next status plus an `application_events` row in the same transaction as the next `add_job`. Retries are safe because of that status check.

### 8.3 `apps/applybot`

Node + Playwright on the `mcr.microsoft.com/playwright` base image. Internal only, bearer token `APPLYBOT_TOKEN`.

```
apps/applybot/
├── src/
│   ├── server.ts               POST /inspect, POST /apply, GET /healthz
│   ├── browser.ts              one browser, new context per request, 90s timeout
│   └── adapters/
│       ├── adapter.ts          interface FormAdapter { detect(page); inspect(page); fill(page, req) }
│       ├── greenhouse.ts       M6
│       ├── lever.ts            deferred (M6)
│       ├── ashby.ts            deferred (M6)
│       └── workday.ts          stub; returns needs_human until built
├── test/fixtures/              saved HTML forms per ATS for Playwright tests
└── Dockerfile
```

| Endpoint        | Request                                                                                                     | Response                                                                                              |
| --------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `POST /inspect` | `{ applyUrl }`                                                                                              | `{ open, atsType, fields: [{ name, label, type, required, options? }] }`                              |
| `POST /apply`   | `{ applyUrl, atsType, answers: [{ field, value, confidence }], files: { cvUrl, coverLetterUrl? }, dryRun }` | `{ status: "submitted" \| "needs_human" \| "failed", reason?, screenshotKeys[], unansweredFields[] }` |

Files arrive as presigned R2 GET URLs valid for 10 minutes; screenshots are uploaded with presigned PUT URLs passed in the request. The bot holds no storage credentials.

The bot returns `needs_human` for a CAPTCHA, login wall, online test link, unknown required field, or any answer with confidence under 0.7. It never stores or asks for site passwords.

`dryRun: true` fills the form and screenshots it without submitting. The nightly `smoke-apply.yml` uses it against one known-open posting per adapter and opens a GitHub issue on failure.

---

## 9. `apps/web` (Next.js)

```
apps/web/src/app/
├── (marketing)/page.tsx, privacy/, terms/, bot/
├── (auth)/login/
├── onboarding/            CV upload → profile review/edit → preferences
├── matches/               list with score, "why you", deadline badge
├── matches/[jobId]/
├── applications/          status board; approve/reject; screenshots
├── settings/              mode, daily cap, preferences, export data, delete account
├── admin/                 companies, crawl runs, DLQ-style failed jobs (admin role)
└── api/
    ├── auth/[...all]/     Better Auth
    ├── cv/                upload route (multipart)
    └── health/            { ok, db, blob }
```

- Mutations are server actions validated with Zod. Route handlers exist only where a plain HTTP endpoint is needed (auth, upload, health).
- Every query is scoped by the session user id, never by a request parameter.
- Tailwind + shadcn/ui.

---

## 10. UK GDPR and data handling

Required before any real user signs up (M2):

- Privacy policy and terms pages, written for CV data and automated applications.
- Register with the ICO and pay the data protection fee if it applies (check the ICO self-assessment).
- **Export:** settings → download a JSON of profile, matches, applications and links to stored files.
- **Delete account:** removes the user row (cascades), deletes all their R2 objects, and is logged without personal data.
- **Retention (`retention_sweep`):** the table-by-table rules are in §3.6. On top of those: application screenshots are deleted 180 days after submission, `awaiting_approval` applications past `approval_expires_at` move to `expired`, and raw crawl payloads in R2 older than 90 days are deleted (they contain no user data).
- **Deletion:** the cascade rules are in §3.5.
- **LLM processors:** while on Bedrock, CV parsing, reranking and letters go to Amazon Web Services (Bedrock, eu-west-2; the `eu.` inference profile keeps requests in EU regions), which doesn't use prompts to train models and processes them under the AWS GDPR data processing addendum. After the switch to OpenRouter, requests go only to endpoints with zero data retention that don't train (`provider.zdr` and `data_collection: "deny"`). The privacy notice names whichever processors are live.
- **Identifiers removed before any LLM call:** `redactCv` strips the account name, email, phone, links and postcode from CV text. Letters use a `{{name}}` placeholder filled in on the server. Redacted CVs are still personal data.
- **Inactive accounts:** CVs, profiles and embeddings are deleted after 12 months without a sign-in, with an email warning 30 days before.
- **18+ only:** the terms require users to be 18 or over, and we delete a user's data if we learn they are under 18.
- Hetzner EU location (Falkenstein, Nuremberg or Helsinki). R2 bucket with EU jurisdiction.
- **Before M8 (US/CA):** Canadian users fall under PIPEDA (and Quebec's Law 25), and US users under state privacy laws such as California's CCPA/CPRA, which mostly apply above revenue or user-count thresholds. Review the privacy policy for both before opening signups there. The export and delete features above already cover the main user rights in both.

---

## 11. Deployment (Dokploy)

### 11.1 Services

| Service    | Source                                            | Exposed                    | Notes                                                                                    |
| ---------- | ------------------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------------- |
| `postgres` | Dokploy database, `pgvector/pgvector:pg17` image  | No                         | Daily backups to R2 `backups/postgres/`, 14-day retention. Test a restore before launch. |
| `web`      | `apps/web/Dockerfile` (Next.js standalone output) | `tadpole.work` via Traefik | Runs `drizzle-kit migrate` as a pre-start step; the only service that migrates.          |
| `worker`   | `apps/worker/Dockerfile`                          | No                         | Starts after `web` migrations.                                                           |
| `crawler`  | `services/crawler/Dockerfile`                     | No                         |                                                                                          |
| `applybot` | `apps/applybot/Dockerfile`                        | No                         | Memory limit 2 GB, restart on failure.                                                   |

Builds use Turborepo `prune --docker` so each TS image only contains its own dependencies.

Deploys: Dokploy auto-deploy from `main` on GitHub. `web` is the exception: building Next.js on the box freezes it, so CI builds the arm64 image after the checks pass and pushes it to Docker Hub (`wendyj/prodpod:tadpole-web`), whose webhook tells Dokploy to pull it. Its image health check on `/api/health` gates a start-first rolling update with automatic rollback. A `staging` branch deploys to `staging.tadpole.work` with its own database and bucket prefix once there are real users (M3).

### 11.2 Edge and box

- Cloudflare proxies `tadpole.work` (orange cloud, Full (strict) TLS). The VPS firewall allows 80/443 only from Cloudflare IP ranges, plus SSH from your IP.
- Turnstile on signup and CV upload.
- Uptime check on `/api/health` and crawler `/healthz` (through an internal health aggregator route in web).
- Unattended security upgrades on the host.

### 11.3 Environment variables

Shared: `DATABASE_URL`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_JURISDICTION` (`eu` for the EU bucket, which answers only on its jurisdiction endpoint).
web: `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID/SECRET`, `RESEND_API_KEY`, `TURNSTILE_SECRET`, `CRAWLER_URL`, `CRAWLER_ADMIN_TOKEN`.
worker: `LLM_JOBS_PROVIDER`, `LLM_JOBS_MODEL`, `LLM_CV_PROVIDER`, `LLM_CV_MODEL`, `AWS_REGION` and `AWS_BEARER_TOKEN_BEDROCK` (a Bedrock API key for an IAM user limited to invoking the two models) while on Bedrock; `LLM_{JOBS,CV}_BASE_URL` and `LLM_{JOBS,CV}_API_KEY` for OpenRouter. Also `APPLYBOT_URL`, `APPLYBOT_TOKEN`, `RESEND_API_KEY`, `EMAIL_FROM`, and `BETTER_AUTH_URL` for links in emails. The worker image sets `MODEL_CACHE_DIR` and `MODEL_OFFLINE=1` for the baked-in embedding model.
crawler: `CRAWL_INTERVAL`, `CRAWL_CONCURRENCY`, `CRAWL_HOST_RPS`, `CRAWLER_ADMIN_TOKEN`.
web + worker: `ENABLED_REGIONS` (comma-separated, default `GB`). Controls which countries appear in onboarding, matching and digests. The crawler ignores it and stores everything.
applybot: `APPLYBOT_TOKEN`.

Secrets live in Dokploy's environment settings. Local values in `.env` (gitignored) with a committed `.env.example`. R2 keys are scoped to the one bucket.

---

## 12. Local development

```
pnpm i
docker compose -f infra/docker-compose.dev.yml up -d   # Postgres + pgvector on :5433
pnpm db:migrate
pnpm seed                                              # loads seeds/companies.csv
pnpm dev                                               # web :3000, worker, applybot :8082
pnpm crawler:dev                                       # go run ./services/crawler/cmd/crawler, :8081
```

Local blobs go to the `tadpole-blobs-dev` R2 bucket, or to `./.blobs` when `BLOB_DRIVER=fs` (default in tests).

Root scripts: `dev`, `build`, `lint` (Biome + golangci-lint), `typecheck`, `test` (Vitest + go test), `db:generate`, `db:migrate`, `sqlc` (regenerate Go queries), `seed`, `crawler:dev`.

Prerequisites: Node 24 LTS (Node 25 works but has no Corepack, so install pnpm with `npm i -g pnpm` or Homebrew), Go 1.27, `golangci-lint`, `sqlc`, Docker.

---

## 13. Testing and CI

Tests the scaffold must include:

- **Go:** table tests per ATS adapter against `testdata/`; opportunity-type, UK location, salary and closing-date parsing cases; dedup and SimHash; a store test against docker-compose Postgres that runs one crawl twice and asserts no duplicate rows, correct `missed_crawls`, and exactly one pending `job_enrich` per changed job.
- **Worker:** each task against a test database with a fake LLM (recorded responses); idempotency (same payload twice → same state).
- **Matching:** unit tests for filters, eligibility and hybrid score; one SQL test for the funnel query.
- **Applybot:** Playwright tests against saved fixture forms in `dryRun`.
- **Contract:** Go job payload structs round-trip against `packages/schema/json`.

`ci.yml` on PR: pnpm + Go caches → `biome check` → `golangci-lint` → `typecheck` → `drizzle-kit generate` and `sqlc generate` with `git diff --exit-code` (no uncommitted schema drift) → tests with a Postgres service container → build all Docker images (no push).

---

## 14. Milestones and acceptance criteria

### M0: scaffold

- [ ] Tree from §1 exists; `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm test` pass.
- [ ] Docker compose Postgres starts; migrations from §3 apply; `sqlc generate` produces Go code from them.
- [ ] The Drizzle-generated DDL matches §3.1–3.2, and the schema tests in §3.8 pass in CI.
- [ ] `pnpm dev` + `pnpm crawler:dev` start every service locally; `/api/health` returns `{ ok: true, db: true, blob: true }`; crawler `/healthz` returns ok.
- [ ] Every worker task, applybot endpoint and crawler package exists as a typed stub with one passing test.
- [ ] Go can enqueue a `job_enrich` via `add_job` and the worker picks it up (end-to-end smoke test).
- [ ] CI is green on an empty PR. All five Docker images build.

### M1: UK ingestion

Greenhouse, Lever and Ashby adapters (Ashby moved up from M5: 14 of the seeded UK employers use it); 59 employers verified by `seeds/discover.ts` against the public APIs. A crawl writes normalized jobs with UK locations, salaries and closing dates. Re-running produces no duplicates and 304s where ETags match.

Result of the first real crawl: 10,450 jobs from 59 employers in about 20 seconds, 1,647 in the UK, 107 UK early-careers jobs queued for enrichment, and all 59 boards returned 304 on the next run. Employers on Workday or their own careers sites (Google, Meta, Apple, Amazon, Microsoft, banks, most IB boutiques) are listed in `seeds/unsupported.csv`. The Workday ones move to M2; custom sites stay in M7.

### M2: Scan

Better Auth, CV upload, editable profile with year of study and right to work, enrichment + embeddings, funnel matches in `/matches`. Privacy policy, export and delete live. Workday ingestion (§5.5), with the UK spring-week employers on Workday verified and seeded, so first years are served before the first signups.

### M3: Rerank with reasons, daily digest, deadline alerts. Deploy to Dokploy with backups verified.

### M4: Assist: grounded cover letter, tailored CV, answers sheet.

### M5: Crawler hardening: Workable, SmartRecruiters; metrics dashboard; failure backoff.

### M6: Deferred. Auto-apply for Greenhouse with approval, cap, screenshots and nightly dry-run smoke test, plus the Workday `needs_human` handoff. Not scheduled until Assist has real users and the founder decides to build it (§8.1).

### M7: Feedback-tuned weights, custom career pages (HTML fetch + LLM extraction, robots.txt enforced).

### M8: US and Canada

US and CA location gazetteers and salary formats, `eligibility/us.ts` and `eligibility/ca.ts`, US/CA work-authorization options in onboarding, seed lists built from SimplifyJobs-style public lists, privacy review for PIPEDA/CCPA, then `ENABLED_REGIONS=GB,US,CA`. Gate: UK has steady weekly active users and match quality you're happy with.

---

## 15. Open questions

| #   | Question                                                              | Default                                                                                                                                                       |
| --- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | LLM provider and models                                               | Decided: Bedrock (Nova Lite for jobs, Claude Haiku 4.5 for CVs) on AWS credits until 28 Apr 2027, then OpenRouter. Haiku 5.5 when the AWS account can use it. |
| 2   | Sectors at launch: tech only, or also finance/consulting/engineering? | Tech + quant/fintech first (Greenhouse/Lever/Ashby), then Workday employers in M2 (§5.5)                                                                      |
| 3   | Ireland in scope?                                                     | Not at launch. Adding `IE` later works like M8.                                                                                                               |
| 4   | Paid tier for Assist/Auto                                             | After M4                                                                                                                                                      |

## 16. Out of scope

OCR for scanned CVs, a trained reranker, online tests or video interviews, storing site credentials, mobile apps, aggregator or LinkedIn/Indeed ingestion (excluded permanently).
