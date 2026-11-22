import {
  APPLICATION_MODES,
  APPLICATION_STATUSES,
  COUNTRIES,
  CV_STATUSES,
  type MatchReasons,
  MODES,
  NOTIFICATION_KINDS,
  type Profile,
  SECTORS,
  YEARS_OF_STUDY,
} from "@tadpole/schema";
import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  real,
  smallint,
  text,
  unique,
  vector,
} from "drizzle-orm/pg-core";
import { user } from "./auth.ts";
import { createdAt, emptyArray, inList, subsetOf, tstz, updatedAt } from "./helpers.ts";
import { EMBEDDING_DIMENSIONS, jobs } from "./jobs.ts";

const userRef = () =>
  text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" });

export const cvFiles = pgTable(
  "cv_files",
  {
    id: text("id").primaryKey(),
    userId: userRef(),
    blobKey: text("blob_key").notNull(),
    sha256: text("sha256").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    textBlobKey: text("text_blob_key"),
    status: text("status", { enum: CV_STATUSES }).notNull().default("uploaded"),
    // Sectors picked on the start screen, read by profile_build before a profile exists.
    sectors: text("sectors").array().notNull().default(emptyArray),
    uploadedAt: tstz("uploaded_at").notNull().defaultNow(),
  },
  (t) => [
    unique("cv_files_user_sha_unique").on(t.userId, t.sha256),
    index("cv_files_user_idx").on(t.userId, t.uploadedAt.desc()),
    check("cv_files_size_ck", sql`${t.sizeBytes} BETWEEN 1 AND 5242880`),
    check("cv_files_status_ck", inList(t.status, CV_STATUSES)),
    check("cv_files_sectors_ck", subsetOf(t.sectors, SECTORS)),
  ],
);

export const profiles = pgTable(
  "profiles",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => user.id, { onDelete: "cascade" }),
    profile: jsonb("profile").$type<Profile>().notNull(),
    profileHash: text("profile_hash").notNull(),
    confirmedAt: tstz("confirmed_at"),
    sourceCvId: text("source_cv_id").references(() => cvFiles.id, { onDelete: "set null" }),
    yearOfStudy: text("year_of_study", { enum: YEARS_OF_STUDY }),
    gradYear: smallint("grad_year"),
    targetCountries: text("target_countries").array().notNull(),
    needsSponsorshipIn: text("needs_sponsorship_in").array().notNull().default(emptyArray),
    wantedTypes: text("wanted_types").array().notNull(),
    placeIds: text("place_ids").array().notNull().default(emptyArray),
    remoteOk: boolean("remote_ok").notNull().default(true),
    sectors: text("sectors").array().notNull().default(emptyArray),
    embedding: vector("embedding", { dimensions: EMBEDDING_DIMENSIONS }),
    embeddingModel: text("embedding_model"),
    mode: text("mode", { enum: MODES }).notNull().default("scan"),
    dailyApplyCap: smallint("daily_apply_cap").notNull().default(5),
    alertsEnabled: boolean("alerts_enabled").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("profiles_profile_ck", sql`jsonb_typeof(${t.profile}) = 'object'`),
    check("profiles_year_ck", inList(t.yearOfStudy, YEARS_OF_STUDY)),
    check("profiles_grad_year_ck", sql`${t.gradYear} BETWEEN 2000 AND 2100`),
    check(
      "profiles_target_countries_ck",
      sql`cardinality(${t.targetCountries}) >= 1 AND ${subsetOf(t.targetCountries, COUNTRIES)}`,
    ),
    check("profiles_sponsorship_ck", subsetOf(t.needsSponsorshipIn, COUNTRIES)),
    check("profiles_wanted_types_ck", sql`cardinality(${t.wantedTypes}) >= 1`),
    check("profiles_mode_ck", inList(t.mode, MODES)),
    check("profiles_cap_ck", sql`${t.dailyApplyCap} BETWEEN 0 AND 25`),
    check("profiles_embedding_ck", sql`(embedding IS NULL) = (embedding_model IS NULL)`),
    index("profiles_countries_gin").using("gin", t.targetCountries).where(sql`confirmed_at IS NOT NULL`),
    index("profiles_types_gin").using("gin", t.wantedTypes).where(sql`confirmed_at IS NOT NULL`),
  ],
);

// Derived and recomputable. User intent lives in match_feedback, saved_jobs and applications.
export const matches = pgTable(
  "matches",
  {
    userId: userRef(),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    vectorScore: real("vector_score").notNull(),
    skillScore: real("skill_score").notNull(),
    recencyScore: real("recency_score").notNull(),
    hybridScore: real("hybrid_score").notNull(),
    llmScore: smallint("llm_score"),
    reasons: jsonb("reasons").$type<MatchReasons>(),
    profileHash: text("profile_hash").notNull(),
    modelVersion: text("model_version"),
    createdAt: createdAt(),
    notifiedAt: tstz("notified_at"),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.jobId] }),
    check("matches_vector_ck", sql`${t.vectorScore} BETWEEN -1 AND 1`),
    check("matches_skill_ck", sql`${t.skillScore} BETWEEN 0 AND 1`),
    check("matches_recency_ck", sql`${t.recencyScore} BETWEEN 0 AND 1`),
    check("matches_llm_score_ck", sql`${t.llmScore} BETWEEN 0 AND 100`),
    check("matches_reasons_ck", sql`reasons IS NULL OR jsonb_typeof(reasons) = 'object'`),
    check("matches_reranked_ck", sql`(llm_score IS NULL) = (reasons IS NULL)`),
    index("matches_user_rank_idx").on(t.userId, t.llmScore.desc().nullsLast(), t.hybridScore.desc()),
    index("matches_user_hybrid_idx").on(t.userId, t.hybridScore.desc()),
    index("matches_job_idx").on(t.jobId),
    index("matches_unnotified_idx").on(t.userId).where(sql`notified_at IS NULL AND llm_score IS NOT NULL`),
  ],
);

// LLM text about the user: personal data, so it carries user_id and cascades.
export const rerankCache = pgTable(
  "rerank_cache",
  {
    userId: userRef(),
    profileHash: text("profile_hash").notNull(),
    contentHash: text("content_hash").notNull(),
    modelVersion: text("model_version").notNull(),
    result: jsonb("result").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.profileHash, t.contentHash, t.modelVersion] }),
    index("rerank_cache_created_idx").on(t.createdAt),
  ],
);

export const matchFeedback = pgTable(
  "match_feedback",
  {
    userId: userRef(),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    signal: smallint("signal").notNull(),
    reason: text("reason"),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.jobId] }),
    check("match_feedback_signal_ck", sql`${t.signal} IN (-1, 1)`),
    index("match_feedback_job_idx").on(t.jobId),
  ],
);

export const savedJobs = pgTable(
  "saved_jobs",
  {
    userId: userRef(),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.jobId] }), index("saved_jobs_job_idx").on(t.jobId)],
);

export const applications = pgTable(
  "applications",
  {
    id: text("id").primaryKey(),
    userId: userRef(),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "restrict" }),
    mode: text("mode", { enum: APPLICATION_MODES }).notNull(),
    status: text("status", { enum: APPLICATION_STATUSES }).notNull().default("draft"),
    attempt: smallint("attempt").notNull().default(1),
    coverLetterKey: text("cover_letter_key"),
    tailoredCvKey: text("tailored_cv_key"),
    answers: jsonb("answers").$type<{ field: string; value: string; confidence: number }[]>(),
    grounding: jsonb("grounding"),
    screenshotKeys: text("screenshot_keys").array().notNull().default(emptyArray),
    error: text("error"),
    approvalExpiresAt: tstz("approval_expires_at"),
    approvedAt: tstz("approved_at"),
    submittedAt: tstz("submitted_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    unique("applications_user_job_unique").on(t.userId, t.jobId),
    check("applications_mode_ck", inList(t.mode, APPLICATION_MODES)),
    check("applications_status_ck", inList(t.status, APPLICATION_STATUSES)),
    check("applications_attempt_ck", sql`${t.attempt} >= 1`),
    check("applications_answers_ck", sql`answers IS NULL OR jsonb_typeof(answers) = 'array'`),
    check("applications_submitted_ck", sql`(status = 'submitted') = (submitted_at IS NOT NULL)`),
    index("applications_user_created_idx").on(t.userId, t.createdAt.desc()),
    index("applications_job_idx").on(t.jobId),
    index("applications_awaiting_idx").on(t.approvalExpiresAt).where(sql`status = 'awaiting_approval'`),
  ],
);

export const applicationEvents = pgTable(
  "application_events",
  {
    id: text("id").primaryKey(),
    applicationId: text("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    fromStatus: text("from_status"),
    toStatus: text("to_status"),
    data: jsonb("data"),
    createdAt: createdAt(),
  },
  (t) => [index("application_events_app_idx").on(t.applicationId, t.createdAt)],
);

export const notifications = pgTable(
  "notifications",
  {
    id: text("id").primaryKey(),
    userId: userRef(),
    kind: text("kind", { enum: NOTIFICATION_KINDS }).notNull(),
    dedupKey: text("dedup_key").notNull(),
    jobId: text("job_id").references(() => jobs.id, { onDelete: "set null" }),
    providerMessageId: text("provider_message_id"),
    sentAt: tstz("sent_at").notNull().defaultNow(),
  },
  (t) => [
    unique("notifications_user_dedup_unique").on(t.userId, t.dedupKey),
    check("notifications_kind_ck", inList(t.kind, NOTIFICATION_KINDS)),
    index("notifications_sent_idx").on(t.sentAt),
  ],
);

export const llmCalls = pgTable(
  "llm_calls",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    feature: text("feature").notNull(),
    model: text("model").notNull(),
    promptVersion: text("prompt_version").notNull(),
    inputTokens: integer("input_tokens").notNull(),
    outputTokens: integer("output_tokens").notNull(),
    costMicroUsd: bigint("cost_micro_usd", { mode: "number" }).notNull().default(0),
    latencyMs: integer("latency_ms").notNull(),
    ok: boolean("ok").notNull(),
    cacheHit: boolean("cache_hit").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    check("llm_calls_tokens_ck", sql`input_tokens >= 0 AND output_tokens >= 0`),
    check("llm_calls_cost_ck", sql`${t.costMicroUsd} >= 0`),
    index("llm_calls_created_idx").on(t.createdAt),
    index("llm_calls_feature_idx").on(t.feature, t.createdAt),
    index("llm_calls_user_idx").on(t.userId).where(sql`user_id IS NOT NULL`),
  ],
);
