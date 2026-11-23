import type { JobsLlm } from "@tadpole/llm";
import type { JobEnrichment } from "@tadpole/schema";
import { runOnce } from "graphile-worker";
import type pg from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Embedder } from "../src/embed.ts";
import { createTaskList } from "../src/tasks.ts";
import { connectionString, freshDatabase } from "./db.ts";

const enrichment: JobEnrichment = {
  opportunityType: "placement",
  startSeason: "2027-28-placement",
  durationMonths: 12,
  coopTermLengths: [],
  eligibleYears: ["penultimate"],
  gradYearMin: 2029,
  gradYearMax: 2028,
  degreeReqs: [{ minClass: "2:1", subjects: [] }],
  rightToWork: "unknown",
  skills: ["python", "sql"],
  summary: "A 12-month data placement using Python and SQL.",
};

let pool: pg.Pool;
let llmCalls = 0;
let llmResult: JobEnrichment = enrichment;
const fakeLlm = {
  purpose: "jobs",
  model: "fake-model",
  generateObject: async () => {
    llmCalls++;
    return llmResult;
  },
} as JobsLlm;
const embedded: string[] = [];
const fakeEmbedder: Embedder = {
  model: "fake-embed",
  embedPassages: async (texts) => {
    embedded.push(...texts);
    return texts.map(() => Array(384).fill(0.05));
  },
  embedQuery: async () => Array(384).fill(0.05),
};
// runOnce drains the queue, so match_job is left out to observe that it was queued.
const work = () => {
  const { match_job: _, ...taskList } = createTaskList({ jobsLlm: fakeLlm, embedder: fakeEmbedder });
  return runOnce({ connectionString, taskList });
};

const h = (c: string) => c.repeat(64);

async function insertJob(id: string, contentHash: string, ruleType = "summer_internship", conf = 0.5) {
  await pool.query(
    `INSERT INTO jobs (id, company_id, external_id, title, description_md, apply_url, place_ids, country_codes,
       work_mode, rule_type, rule_type_confidence, dedup_key, content_hash, simhash, raw_blob_key)
     VALUES ($1, 'c1', $1, 'Data Analyst Placement', 'A 12 month placement.', 'https://x/' || $1, '{gb:london}',
       '{GB}', 'onsite', $3, $4, 'k-' || $1, $2, 0, 'raw')`,
    [id, contentHash, ruleType, conf],
  );
}
const enqueue = (id: string, contentHash: string) =>
  pool.query(
    `SELECT graphile_worker.add_job('job_enrich', json_build_object('jobId', $1::text, 'contentHash', $2::text),
       job_key => 'enrich:' || $1::text)`,
    [id, contentHash],
  );
const queued = async (task: string) =>
  (
    await pool.query(
      `SELECT j.key FROM graphile_worker._private_jobs j JOIN graphile_worker._private_tasks t ON t.id = j.task_id
       WHERE t.identifier = $1`,
      [task],
    )
  ).rows.map((r) => r.key);

beforeAll(async () => {
  pool = await freshDatabase();
  await pool.query(
    `INSERT INTO companies (id, name, ats_type, board_slug) VALUES ('c1', 'Acme', 'greenhouse', 'acme')`,
  );
});
beforeEach(async () => {
  await pool.query("DELETE FROM graphile_worker._private_jobs");
  llmCalls = 0;
  llmResult = enrichment;
  embedded.length = 0;
});
afterAll(() => pool.end());

describe("job_enrich → job_embed", () => {
  it("enriches, overrides an unsure rule type, embeds, and queues matching", async () => {
    await insertJob("p1", h("1"));
    await enqueue("p1", h("1"));
    await work();
    const { rows } = await pool.query(
      `SELECT opportunity_type, llm_type, enriched_hash, duration_months, grad_year_min, grad_year_max, skills, summary
       FROM jobs WHERE id = 'p1'`,
    );
    expect(rows[0]).toMatchObject({
      opportunity_type: "placement",
      llm_type: "placement",
      enriched_hash: h("1"),
      duration_months: 12,
      grad_year_min: 2028,
      grad_year_max: 2029,
      skills: ["python", "sql"],
      summary: "A 12-month data placement using Python and SQL.",
    });
    const emb = await pool.query(`SELECT model, content_hash FROM job_embeddings WHERE job_id = 'p1'`);
    expect(emb.rows[0]).toEqual({ model: "fake-embed", content_hash: h("1") });
    expect(embedded[0]).toContain("Data Analyst Placement at Acme");
    expect(await queued("match_job")).toEqual(["match-job:p1"]);
  });

  it("uses the cache for a posting with the same content and model", async () => {
    await insertJob("p2", h("1"));
    await enqueue("p2", h("1"));
    await work();
    expect(llmCalls).toBe(0);
    const { rows } = await pool.query(`SELECT enriched_hash FROM jobs WHERE id = 'p2'`);
    expect(rows[0].enriched_hash).toBe(h("1"));
  });

  it("does nothing when the posting changed after the task was queued", async () => {
    await insertJob("p3", h("2"));
    await enqueue("p3", h("3"));
    await work();
    expect(llmCalls).toBe(0);
    const { rows } = await pool.query(`SELECT enriched_hash FROM jobs WHERE id = 'p3'`);
    expect(rows[0].enriched_hash).toBeNull();
  });

  it("does not embed a job the LLM says is not early careers", async () => {
    llmResult = { ...enrichment, opportunityType: "not_early_careers" };
    await insertJob("p4", h("4"));
    await enqueue("p4", h("4"));
    await work();
    expect(llmCalls).toBe(1);
    expect(await pool.query(`SELECT 1 FROM job_embeddings WHERE job_id = 'p4'`)).toHaveProperty(
      "rowCount",
      0,
    );
  });

  it("keeps a confident rule type even if the LLM disagrees", async () => {
    llmResult = { ...enrichment, opportunityType: "graduate_scheme" };
    await insertJob("p5", h("5"), "spring_week", 1);
    await enqueue("p5", h("5"));
    await work();
    const { rows } = await pool.query(`SELECT opportunity_type, llm_type FROM jobs WHERE id = 'p5'`);
    expect(rows[0]).toEqual({ opportunity_type: "spring_week", llm_type: "graduate_scheme" });
  });
});
