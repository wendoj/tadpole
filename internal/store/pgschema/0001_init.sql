CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"token" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"impersonated_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"role" text DEFAULT 'user' NOT NULL,
	"banned" boolean DEFAULT false NOT NULL,
	"ban_reason" text,
	"ban_expires" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "companies" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"ats_type" text NOT NULL,
	"board_slug" text NOT NULL,
	"careers_url" text,
	"sectors" text[] DEFAULT '{}' NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"etag" text,
	"last_crawled_at" timestamp with time zone,
	"last_status" text,
	"consecutive_failures" integer DEFAULT 0 NOT NULL,
	"crawl_lease_until" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "companies_ats_board_unique" UNIQUE("ats_type","board_slug"),
	CONSTRAINT "companies_ats_type_ck" CHECK ("companies"."ats_type" IN ('greenhouse', 'lever', 'ashby', 'smartrecruiters', 'workable', 'workday', 'custom')),
	CONSTRAINT "companies_last_status_ck" CHECK ("companies"."last_status" IN ('ok', 'not_modified', 'not_found', 'error')),
	CONSTRAINT "companies_failures_ck" CHECK ("companies"."consecutive_failures" >= 0)
);
--> statement-breakpoint
CREATE TABLE "crawl_results" (
	"crawl_run_id" text NOT NULL,
	"company_id" text NOT NULL,
	"status" text NOT NULL,
	"http_status" smallint,
	"jobs_seen" integer DEFAULT 0 NOT NULL,
	"duration_ms" integer NOT NULL,
	"error" text,
	"raw_blob_key" text,
	CONSTRAINT "crawl_results_crawl_run_id_company_id_pk" PRIMARY KEY("crawl_run_id","company_id"),
	CONSTRAINT "crawl_results_status_ck" CHECK ("crawl_results"."status" IN ('ok', 'not_modified', 'not_found', 'error'))
);
--> statement-breakpoint
CREATE TABLE "crawl_runs" (
	"id" text PRIMARY KEY NOT NULL,
	"trigger" text NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	"companies" integer DEFAULT 0 NOT NULL,
	"not_modified" integer DEFAULT 0 NOT NULL,
	"jobs_new" integer DEFAULT 0 NOT NULL,
	"jobs_updated" integer DEFAULT 0 NOT NULL,
	"jobs_closed" integer DEFAULT 0 NOT NULL,
	"errors" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "crawl_runs_trigger_ck" CHECK ("crawl_runs"."trigger" IN ('schedule', 'admin', 'retry'))
);
--> statement-breakpoint
CREATE TABLE "enrichment_cache" (
	"content_hash" text NOT NULL,
	"model_version" text NOT NULL,
	"result" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "enrichment_cache_content_hash_model_version_pk" PRIMARY KEY("content_hash","model_version")
);
--> statement-breakpoint
CREATE TABLE "job_embeddings" (
	"job_id" text PRIMARY KEY NOT NULL,
	"model" text NOT NULL,
	"content_hash" text NOT NULL,
	"embedding" vector(1536) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "jobs" (
	"id" text PRIMARY KEY NOT NULL,
	"company_id" text NOT NULL,
	"external_id" text NOT NULL,
	"title" text NOT NULL,
	"description_md" text NOT NULL,
	"apply_url" text NOT NULL,
	"place_ids" text[] DEFAULT '{}' NOT NULL,
	"locations_raw" text[] DEFAULT '{}' NOT NULL,
	"country_codes" text[] DEFAULT '{}' NOT NULL,
	"work_mode" text NOT NULL,
	"rule_type" text NOT NULL,
	"rule_type_confidence" real NOT NULL,
	"salary_min_minor" bigint,
	"salary_max_minor" bigint,
	"salary_currency" text,
	"salary_period" text,
	"posted_at" timestamp with time zone,
	"closes_at" timestamp with time zone,
	"rolling" boolean DEFAULT false NOT NULL,
	"llm_type" text,
	"start_season" text,
	"duration_months" smallint,
	"coop_term_lengths" smallint[] DEFAULT '{}' NOT NULL,
	"eligible_years" text[] DEFAULT '{}' NOT NULL,
	"grad_year_min" smallint,
	"grad_year_max" smallint,
	"degree_reqs" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"right_to_work" text DEFAULT 'unknown' NOT NULL,
	"skills" text[] DEFAULT '{}' NOT NULL,
	"opportunity_type" text GENERATED ALWAYS AS (CASE WHEN rule_type_confidence >= 0.8 OR llm_type IS NULL THEN rule_type ELSE llm_type END) STORED,
	"status" text DEFAULT 'open' NOT NULL,
	"closed_at" timestamp with time zone,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"missed_crawls" integer DEFAULT 0 NOT NULL,
	"dedup_key" text NOT NULL,
	"content_hash" text NOT NULL,
	"simhash" bigint NOT NULL,
	"duplicate_of" text,
	"enriched_hash" text,
	"embedded_hash" text,
	"raw_blob_key" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "jobs_company_external_unique" UNIQUE("company_id","external_id"),
	CONSTRAINT "jobs_work_mode_ck" CHECK ("jobs"."work_mode" IN ('onsite', 'hybrid', 'remote', 'unknown')),
	CONSTRAINT "jobs_rule_type_ck" CHECK ("jobs"."rule_type" IN ('summer_internship', 'placement', 'spring_week', 'off_cycle_internship', 'coop', 'graduate_scheme', 'apprenticeship', 'other_early_careers', 'not_early_careers')),
	CONSTRAINT "jobs_llm_type_ck" CHECK ("jobs"."llm_type" IN ('summer_internship', 'placement', 'spring_week', 'off_cycle_internship', 'coop', 'graduate_scheme', 'apprenticeship', 'other_early_careers', 'not_early_careers')),
	CONSTRAINT "jobs_rule_confidence_ck" CHECK ("jobs"."rule_type_confidence" BETWEEN 0 AND 1),
	CONSTRAINT "jobs_salary_min_ck" CHECK ("jobs"."salary_min_minor" >= 0),
	CONSTRAINT "jobs_salary_max_ck" CHECK ("jobs"."salary_max_minor" >= 0),
	CONSTRAINT "jobs_currency_ck" CHECK ("jobs"."salary_currency" IN ('GBP', 'USD', 'CAD')),
	CONSTRAINT "jobs_salary_period_ck" CHECK ("jobs"."salary_period" IN ('year', 'month', 'week', 'day', 'hour')),
	CONSTRAINT "jobs_salary_ck" CHECK ((salary_min_minor IS NULL AND salary_max_minor IS NULL)
        OR (salary_currency IS NOT NULL AND salary_period IS NOT NULL
            AND (salary_min_minor IS NULL OR salary_max_minor IS NULL OR salary_min_minor <= salary_max_minor))),
	CONSTRAINT "jobs_duration_ck" CHECK ("jobs"."duration_months" BETWEEN 1 AND 36),
	CONSTRAINT "jobs_eligible_years_ck" CHECK ("jobs"."eligible_years" <@ ARRAY['first', 'penultimate', 'final', 'graduate', 'placement_year']::text[]),
	CONSTRAINT "jobs_grad_year_min_ck" CHECK ("jobs"."grad_year_min" BETWEEN 2000 AND 2100),
	CONSTRAINT "jobs_grad_year_max_ck" CHECK ("jobs"."grad_year_max" BETWEEN 2000 AND 2100),
	CONSTRAINT "jobs_grad_year_ck" CHECK (grad_year_min IS NULL OR grad_year_max IS NULL OR grad_year_min <= grad_year_max),
	CONSTRAINT "jobs_degree_reqs_ck" CHECK (jsonb_typeof("jobs"."degree_reqs") = 'array'),
	CONSTRAINT "jobs_right_to_work_ck" CHECK ("jobs"."right_to_work" IN ('required', 'sponsorship_available', 'student_visa_ok', 'unknown')),
	CONSTRAINT "jobs_status_ck" CHECK ("jobs"."status" IN ('open', 'closed')),
	CONSTRAINT "jobs_missed_crawls_ck" CHECK ("jobs"."missed_crawls" >= 0),
	CONSTRAINT "jobs_closed_ck" CHECK ((status = 'closed') = (closed_at IS NOT NULL)),
	CONSTRAINT "jobs_not_self_dup_ck" CHECK (duplicate_of IS NULL OR duplicate_of <> id)
);
--> statement-breakpoint
CREATE TABLE "application_events" (
	"id" text PRIMARY KEY NOT NULL,
	"application_id" text NOT NULL,
	"type" text NOT NULL,
	"from_status" text,
	"to_status" text,
	"data" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "applications" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"job_id" text NOT NULL,
	"mode" text NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"attempt" smallint DEFAULT 1 NOT NULL,
	"cover_letter_key" text,
	"tailored_cv_key" text,
	"answers" jsonb,
	"grounding" jsonb,
	"screenshot_keys" text[] DEFAULT '{}' NOT NULL,
	"error" text,
	"approval_expires_at" timestamp with time zone,
	"approved_at" timestamp with time zone,
	"submitted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "applications_user_job_unique" UNIQUE("user_id","job_id"),
	CONSTRAINT "applications_mode_ck" CHECK ("applications"."mode" IN ('manual', 'assist', 'auto')),
	CONSTRAINT "applications_status_ck" CHECK ("applications"."status" IN ('draft', 'verifying', 'generating', 'awaiting_approval', 'submitting', 'submitted', 'needs_human', 'failed', 'job_closed', 'expired')),
	CONSTRAINT "applications_attempt_ck" CHECK ("applications"."attempt" >= 1),
	CONSTRAINT "applications_answers_ck" CHECK (answers IS NULL OR jsonb_typeof(answers) = 'array'),
	CONSTRAINT "applications_submitted_ck" CHECK ((status = 'submitted') = (submitted_at IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "cv_files" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"blob_key" text NOT NULL,
	"sha256" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"text_blob_key" text,
	"status" text DEFAULT 'uploaded' NOT NULL,
	"uploaded_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cv_files_user_sha_unique" UNIQUE("user_id","sha256"),
	CONSTRAINT "cv_files_size_ck" CHECK ("cv_files"."size_bytes" BETWEEN 1 AND 5242880),
	CONSTRAINT "cv_files_status_ck" CHECK ("cv_files"."status" IN ('uploaded', 'parsed', 'needs_ocr', 'failed'))
);
--> statement-breakpoint
CREATE TABLE "llm_calls" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text,
	"feature" text NOT NULL,
	"model" text NOT NULL,
	"prompt_version" text NOT NULL,
	"input_tokens" integer NOT NULL,
	"output_tokens" integer NOT NULL,
	"cost_micro_usd" bigint DEFAULT 0 NOT NULL,
	"latency_ms" integer NOT NULL,
	"ok" boolean NOT NULL,
	"cache_hit" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "llm_calls_tokens_ck" CHECK (input_tokens >= 0 AND output_tokens >= 0),
	CONSTRAINT "llm_calls_cost_ck" CHECK ("llm_calls"."cost_micro_usd" >= 0)
);
--> statement-breakpoint
CREATE TABLE "match_feedback" (
	"user_id" text NOT NULL,
	"job_id" text NOT NULL,
	"signal" smallint NOT NULL,
	"reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "match_feedback_user_id_job_id_pk" PRIMARY KEY("user_id","job_id"),
	CONSTRAINT "match_feedback_signal_ck" CHECK ("match_feedback"."signal" IN (-1, 1))
);
--> statement-breakpoint
CREATE TABLE "matches" (
	"user_id" text NOT NULL,
	"job_id" text NOT NULL,
	"vector_score" real NOT NULL,
	"skill_score" real NOT NULL,
	"recency_score" real NOT NULL,
	"hybrid_score" real NOT NULL,
	"llm_score" smallint,
	"reasons" jsonb,
	"profile_hash" text NOT NULL,
	"model_version" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"notified_at" timestamp with time zone,
	CONSTRAINT "matches_user_id_job_id_pk" PRIMARY KEY("user_id","job_id"),
	CONSTRAINT "matches_vector_ck" CHECK ("matches"."vector_score" BETWEEN -1 AND 1),
	CONSTRAINT "matches_skill_ck" CHECK ("matches"."skill_score" BETWEEN 0 AND 1),
	CONSTRAINT "matches_recency_ck" CHECK ("matches"."recency_score" BETWEEN 0 AND 1),
	CONSTRAINT "matches_llm_score_ck" CHECK ("matches"."llm_score" BETWEEN 0 AND 100),
	CONSTRAINT "matches_reasons_ck" CHECK (reasons IS NULL OR jsonb_typeof(reasons) = 'object'),
	CONSTRAINT "matches_reranked_ck" CHECK ((llm_score IS NULL) = (reasons IS NULL))
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"kind" text NOT NULL,
	"dedup_key" text NOT NULL,
	"job_id" text,
	"provider_message_id" text,
	"sent_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notifications_user_dedup_unique" UNIQUE("user_id","dedup_key"),
	CONSTRAINT "notifications_kind_ck" CHECK ("notifications"."kind" IN ('digest', 'deadline_7d', 'deadline_1d', 'application_update'))
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"user_id" text PRIMARY KEY NOT NULL,
	"profile" jsonb NOT NULL,
	"profile_hash" text NOT NULL,
	"confirmed_at" timestamp with time zone,
	"source_cv_id" text,
	"year_of_study" text,
	"grad_year" smallint,
	"target_countries" text[] NOT NULL,
	"needs_sponsorship_in" text[] DEFAULT '{}' NOT NULL,
	"wanted_types" text[] NOT NULL,
	"place_ids" text[] DEFAULT '{}' NOT NULL,
	"remote_ok" boolean DEFAULT true NOT NULL,
	"sectors" text[] DEFAULT '{}' NOT NULL,
	"embedding" vector(1536),
	"embedding_model" text,
	"mode" text DEFAULT 'scan' NOT NULL,
	"daily_apply_cap" smallint DEFAULT 5 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "profiles_profile_ck" CHECK (jsonb_typeof("profiles"."profile") = 'object'),
	CONSTRAINT "profiles_year_ck" CHECK ("profiles"."year_of_study" IN ('first', 'penultimate', 'final', 'graduate')),
	CONSTRAINT "profiles_grad_year_ck" CHECK ("profiles"."grad_year" BETWEEN 2000 AND 2100),
	CONSTRAINT "profiles_target_countries_ck" CHECK (cardinality("profiles"."target_countries") >= 1 AND "profiles"."target_countries" <@ ARRAY['GB', 'US', 'CA']::text[]),
	CONSTRAINT "profiles_sponsorship_ck" CHECK ("profiles"."needs_sponsorship_in" <@ ARRAY['GB', 'US', 'CA']::text[]),
	CONSTRAINT "profiles_wanted_types_ck" CHECK (cardinality("profiles"."wanted_types") >= 1),
	CONSTRAINT "profiles_mode_ck" CHECK ("profiles"."mode" IN ('scan', 'assist', 'auto')),
	CONSTRAINT "profiles_cap_ck" CHECK ("profiles"."daily_apply_cap" BETWEEN 0 AND 25),
	CONSTRAINT "profiles_embedding_ck" CHECK ((embedding IS NULL) = (embedding_model IS NULL))
);
--> statement-breakpoint
CREATE TABLE "rerank_cache" (
	"user_id" text NOT NULL,
	"profile_hash" text NOT NULL,
	"content_hash" text NOT NULL,
	"model_version" text NOT NULL,
	"result" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rerank_cache_user_id_profile_hash_content_hash_model_version_pk" PRIMARY KEY("user_id","profile_hash","content_hash","model_version")
);
--> statement-breakpoint
CREATE TABLE "saved_jobs" (
	"user_id" text NOT NULL,
	"job_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "saved_jobs_user_id_job_id_pk" PRIMARY KEY("user_id","job_id")
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crawl_results" ADD CONSTRAINT "crawl_results_crawl_run_id_crawl_runs_id_fk" FOREIGN KEY ("crawl_run_id") REFERENCES "public"."crawl_runs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crawl_results" ADD CONSTRAINT "crawl_results_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "job_embeddings" ADD CONSTRAINT "job_embeddings_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_duplicate_of_fk" FOREIGN KEY ("duplicate_of") REFERENCES "public"."jobs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "application_events" ADD CONSTRAINT "application_events_application_id_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cv_files" ADD CONSTRAINT "cv_files_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "llm_calls" ADD CONSTRAINT "llm_calls_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_feedback" ADD CONSTRAINT "match_feedback_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_feedback" ADD CONSTRAINT "match_feedback_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_source_cv_id_cv_files_id_fk" FOREIGN KEY ("source_cv_id") REFERENCES "public"."cv_files"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rerank_cache" ADD CONSTRAINT "rerank_cache_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saved_jobs" ADD CONSTRAINT "saved_jobs_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saved_jobs" ADD CONSTRAINT "saved_jobs_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_user_idx" ON "account" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "session_user_idx" ON "session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "companies_due_idx" ON "companies" USING btree ("last_crawled_at" NULLS FIRST) WHERE "companies"."enabled";--> statement-breakpoint
CREATE INDEX "crawl_results_company_idx" ON "crawl_results" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "crawl_runs_started_idx" ON "crawl_runs" USING btree ("started_at");--> statement-breakpoint
CREATE INDEX "enrichment_cache_created_idx" ON "enrichment_cache" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "job_embeddings_hnsw" ON "job_embeddings" USING hnsw ("embedding" vector_cosine_ops);--> statement-breakpoint
CREATE INDEX "jobs_open_type_idx" ON "jobs" USING btree ("opportunity_type","closes_at") WHERE status = 'open' AND duplicate_of IS NULL;--> statement-breakpoint
CREATE INDEX "jobs_open_countries_gin" ON "jobs" USING gin ("country_codes") WHERE status = 'open';--> statement-breakpoint
CREATE INDEX "jobs_open_places_gin" ON "jobs" USING gin ("place_ids") WHERE status = 'open';--> statement-breakpoint
CREATE INDEX "jobs_closes_idx" ON "jobs" USING btree ("closes_at") WHERE status = 'open' AND closes_at IS NOT NULL;--> statement-breakpoint
CREATE INDEX "jobs_dedup_idx" ON "jobs" USING btree ("dedup_key");--> statement-breakpoint
CREATE INDEX "jobs_duplicate_of_idx" ON "jobs" USING btree ("duplicate_of") WHERE duplicate_of IS NOT NULL;--> statement-breakpoint
CREATE INDEX "jobs_closed_at_idx" ON "jobs" USING btree ("closed_at") WHERE status = 'closed';--> statement-breakpoint
CREATE INDEX "application_events_app_idx" ON "application_events" USING btree ("application_id","created_at");--> statement-breakpoint
CREATE INDEX "applications_user_created_idx" ON "applications" USING btree ("user_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "applications_job_idx" ON "applications" USING btree ("job_id");--> statement-breakpoint
CREATE INDEX "applications_awaiting_idx" ON "applications" USING btree ("approval_expires_at") WHERE status = 'awaiting_approval';--> statement-breakpoint
CREATE INDEX "cv_files_user_idx" ON "cv_files" USING btree ("user_id","uploaded_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "llm_calls_created_idx" ON "llm_calls" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "llm_calls_feature_idx" ON "llm_calls" USING btree ("feature","created_at");--> statement-breakpoint
CREATE INDEX "llm_calls_user_idx" ON "llm_calls" USING btree ("user_id") WHERE user_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX "match_feedback_job_idx" ON "match_feedback" USING btree ("job_id");--> statement-breakpoint
CREATE INDEX "matches_user_rank_idx" ON "matches" USING btree ("user_id","llm_score" DESC NULLS LAST,"hybrid_score" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "matches_user_hybrid_idx" ON "matches" USING btree ("user_id","hybrid_score" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "matches_job_idx" ON "matches" USING btree ("job_id");--> statement-breakpoint
CREATE INDEX "matches_unnotified_idx" ON "matches" USING btree ("user_id") WHERE notified_at IS NULL AND llm_score IS NOT NULL;--> statement-breakpoint
CREATE INDEX "notifications_sent_idx" ON "notifications" USING btree ("sent_at");--> statement-breakpoint
CREATE INDEX "profiles_countries_gin" ON "profiles" USING gin ("target_countries") WHERE confirmed_at IS NOT NULL;--> statement-breakpoint
CREATE INDEX "profiles_types_gin" ON "profiles" USING gin ("wanted_types") WHERE confirmed_at IS NOT NULL;--> statement-breakpoint
CREATE INDEX "rerank_cache_created_idx" ON "rerank_cache" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "saved_jobs_job_idx" ON "saved_jobs" USING btree ("job_id");