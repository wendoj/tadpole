import {
  ATS_TYPES,
  CRAWL_STATUSES,
  CRAWL_TRIGGERS,
  CURRENCIES,
  ELIGIBLE_YEARS,
  JOB_STATUSES,
  type JobEnrichment,
  OPPORTUNITY_TYPES,
  RIGHT_TO_WORK,
  SALARY_PERIODS,
  WORK_MODES,
} from "@tadpole/schema";
import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  foreignKey,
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
import { createdAt, emptyArray, inList, subsetOf, tstz, updatedAt } from "./helpers.ts";

// bge-small-en-v1.5, run locally by the worker (spec §0).
export const EMBEDDING_DIMENSIONS = 384;

export const companies = pgTable(
  "companies",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    atsType: text("ats_type", { enum: ATS_TYPES }).notNull(),
    boardSlug: text("board_slug").notNull(),
    careersUrl: text("careers_url"),
    sectors: text("sectors").array().notNull().default(emptyArray),
    /** The employer's own website, for its logo. Set by seeds/load.ts. */
    domain: text("domain"),
    enabled: boolean("enabled").notNull().default(true),
    etag: text("etag"),
    lastCrawledAt: tstz("last_crawled_at"),
    lastStatus: text("last_status", { enum: CRAWL_STATUSES }),
    consecutiveFailures: integer("consecutive_failures").notNull().default(0),
    crawlLeaseUntil: tstz("crawl_lease_until"),
    createdAt: createdAt(),
  },
  (t) => [
    unique("companies_ats_board_unique").on(t.atsType, t.boardSlug),
    index("companies_due_idx").on(t.lastCrawledAt.asc().nullsFirst()).where(sql`${t.enabled}`),
    check("companies_ats_type_ck", inList(t.atsType, ATS_TYPES)),
    check("companies_last_status_ck", inList(t.lastStatus, CRAWL_STATUSES)),
    check("companies_failures_ck", sql`${t.consecutiveFailures} >= 0`),
  ],
);

export const crawlRuns = pgTable(
  "crawl_runs",
  {
    id: text("id").primaryKey(),
    trigger: text("trigger", { enum: CRAWL_TRIGGERS }).notNull(),
    startedAt: tstz("started_at").notNull().defaultNow(),
    finishedAt: tstz("finished_at"),
    companies: integer("companies").notNull().default(0),
    notModified: integer("not_modified").notNull().default(0),
    jobsNew: integer("jobs_new").notNull().default(0),
    jobsUpdated: integer("jobs_updated").notNull().default(0),
    jobsClosed: integer("jobs_closed").notNull().default(0),
    errors: integer("errors").notNull().default(0),
  },
  (t) => [
    index("crawl_runs_started_idx").on(t.startedAt),
    check("crawl_runs_trigger_ck", inList(t.trigger, CRAWL_TRIGGERS)),
  ],
);

export const crawlResults = pgTable(
  "crawl_results",
  {
    crawlRunId: text("crawl_run_id")
      .notNull()
      .references(() => crawlRuns.id, { onDelete: "cascade" }),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    status: text("status", { enum: CRAWL_STATUSES }).notNull(),
    httpStatus: smallint("http_status"),
    jobsSeen: integer("jobs_seen").notNull().default(0),
    durationMs: integer("duration_ms").notNull(),
    error: text("error"),
    rawBlobKey: text("raw_blob_key"),
  },
  (t) => [
    primaryKey({ columns: [t.crawlRunId, t.companyId] }),
    index("crawl_results_company_idx").on(t.companyId),
    check("crawl_results_status_ck", inList(t.status, CRAWL_STATUSES)),
  ],
);

export const jobs = pgTable(
  "jobs",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    externalId: text("external_id").notNull(),
    title: text("title").notNull(),
    descriptionMd: text("description_md").notNull(),
    applyUrl: text("apply_url").notNull(),

    // crawler-owned
    placeIds: text("place_ids").array().notNull().default(emptyArray),
    locationsRaw: text("locations_raw").array().notNull().default(emptyArray),
    countryCodes: text("country_codes").array().notNull().default(emptyArray),
    workMode: text("work_mode", { enum: WORK_MODES }).notNull(),
    ruleType: text("rule_type", { enum: OPPORTUNITY_TYPES }).notNull(),
    ruleTypeConfidence: real("rule_type_confidence").notNull(),
    salaryMinMinor: bigint("salary_min_minor", { mode: "number" }),
    salaryMaxMinor: bigint("salary_max_minor", { mode: "number" }),
    salaryCurrency: text("salary_currency", { enum: CURRENCIES }),
    salaryPeriod: text("salary_period", { enum: SALARY_PERIODS }),
    postedAt: tstz("posted_at"),
    closesAt: tstz("closes_at"),
    rolling: boolean("rolling").notNull().default(false),

    // worker-owned
    llmType: text("llm_type", { enum: OPPORTUNITY_TYPES }),
    startSeason: text("start_season"),
    durationMonths: smallint("duration_months"),
    coopTermLengths: smallint("coop_term_lengths").array().notNull().default(emptyArray),
    eligibleYears: text("eligible_years").array().notNull().default(emptyArray),
    gradYearMin: smallint("grad_year_min"),
    gradYearMax: smallint("grad_year_max"),
    degreeReqs: jsonb("degree_reqs").$type<JobEnrichment["degreeReqs"]>().notNull().default([]),
    rightToWork: text("right_to_work", { enum: RIGHT_TO_WORK }).notNull().default("unknown"),
    skills: text("skills").array().notNull().default(emptyArray),
    summary: text("summary"),

    // rules win when confident, else the LLM, else rules (spec §3.3)
    opportunityType: text("opportunity_type", { enum: OPPORTUNITY_TYPES }).generatedAlwaysAs(
      sql`CASE WHEN rule_type_confidence >= 0.8 OR llm_type IS NULL THEN rule_type ELSE llm_type END`,
    ),

    status: text("status", { enum: JOB_STATUSES }).notNull().default("open"),
    closedAt: tstz("closed_at"),
    firstSeenAt: tstz("first_seen_at").notNull().defaultNow(),
    lastSeenAt: tstz("last_seen_at").notNull().defaultNow(),
    missedCrawls: integer("missed_crawls").notNull().default(0),

    dedupKey: text("dedup_key").notNull(),
    contentHash: text("content_hash").notNull(),
    simhash: bigint("simhash", { mode: "bigint" }).notNull(),
    duplicateOf: text("duplicate_of"),
    enrichedHash: text("enriched_hash"),
    embeddedHash: text("embedded_hash"),
    rawBlobKey: text("raw_blob_key").notNull(),
    updatedAt: updatedAt(),
  },
  (t) => [
    unique("jobs_company_external_unique").on(t.companyId, t.externalId),
    foreignKey({ name: "jobs_duplicate_of_fk", columns: [t.duplicateOf], foreignColumns: [t.id] }).onDelete(
      "set null",
    ),
    check("jobs_work_mode_ck", inList(t.workMode, WORK_MODES)),
    check("jobs_rule_type_ck", inList(t.ruleType, OPPORTUNITY_TYPES)),
    check("jobs_llm_type_ck", inList(t.llmType, OPPORTUNITY_TYPES)),
    check("jobs_rule_confidence_ck", sql`${t.ruleTypeConfidence} BETWEEN 0 AND 1`),
    check("jobs_salary_min_ck", sql`${t.salaryMinMinor} >= 0`),
    check("jobs_salary_max_ck", sql`${t.salaryMaxMinor} >= 0`),
    check("jobs_currency_ck", inList(t.salaryCurrency, CURRENCIES)),
    check("jobs_salary_period_ck", inList(t.salaryPeriod, SALARY_PERIODS)),
    check(
      "jobs_salary_ck",
      sql`(salary_min_minor IS NULL AND salary_max_minor IS NULL)
        OR (salary_currency IS NOT NULL AND salary_period IS NOT NULL
            AND (salary_min_minor IS NULL OR salary_max_minor IS NULL OR salary_min_minor <= salary_max_minor))`,
    ),
    check("jobs_duration_ck", sql`${t.durationMonths} BETWEEN 1 AND 36`),
    check("jobs_eligible_years_ck", subsetOf(t.eligibleYears, ELIGIBLE_YEARS)),
    check("jobs_grad_year_min_ck", sql`${t.gradYearMin} BETWEEN 2000 AND 2100`),
    check("jobs_grad_year_max_ck", sql`${t.gradYearMax} BETWEEN 2000 AND 2100`),
    check(
      "jobs_grad_year_ck",
      sql`grad_year_min IS NULL OR grad_year_max IS NULL OR grad_year_min <= grad_year_max`,
    ),
    check("jobs_degree_reqs_ck", sql`jsonb_typeof(${t.degreeReqs}) = 'array'`),
    check("jobs_right_to_work_ck", inList(t.rightToWork, RIGHT_TO_WORK)),
    check("jobs_status_ck", inList(t.status, JOB_STATUSES)),
    check("jobs_missed_crawls_ck", sql`${t.missedCrawls} >= 0`),
    check("jobs_closed_ck", sql`(status = 'closed') = (closed_at IS NOT NULL)`),
    check("jobs_not_self_dup_ck", sql`duplicate_of IS NULL OR duplicate_of <> id`),

    index("jobs_open_type_idx")
      .on(t.opportunityType, t.closesAt)
      .where(sql`status = 'open' AND duplicate_of IS NULL`),
    index("jobs_open_countries_gin").using("gin", t.countryCodes).where(sql`status = 'open'`),
    index("jobs_open_places_gin").using("gin", t.placeIds).where(sql`status = 'open'`),
    index("jobs_closes_idx").on(t.closesAt).where(sql`status = 'open' AND closes_at IS NOT NULL`),
    index("jobs_dedup_idx").on(t.dedupKey),
    index("jobs_duplicate_of_idx").on(t.duplicateOf).where(sql`duplicate_of IS NOT NULL`),
    index("jobs_closed_at_idx").on(t.closedAt).where(sql`status = 'closed'`),
  ],
);

// Only open, non-duplicate, early-careers jobs have a row here (spec §3.3).
export const jobEmbeddings = pgTable(
  "job_embeddings",
  {
    jobId: text("job_id")
      .primaryKey()
      .references(() => jobs.id, { onDelete: "cascade" }),
    model: text("model").notNull(),
    contentHash: text("content_hash").notNull(),
    embedding: vector("embedding", { dimensions: EMBEDDING_DIMENSIONS }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("job_embeddings_hnsw").using("hnsw", t.embedding.op("vector_cosine_ops"))],
);

export const enrichmentCache = pgTable(
  "enrichment_cache",
  {
    contentHash: text("content_hash").notNull(),
    modelVersion: text("model_version").notNull(),
    result: jsonb("result").$type<JobEnrichment>().notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ columns: [t.contentHash, t.modelVersion] }),
    index("enrichment_cache_created_idx").on(t.createdAt),
  ],
);
