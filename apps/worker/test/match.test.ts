import type { CvLlm } from "@tadpole/llm";
import type { Profile } from "@tadpole/schema";
import { runOnce } from "graphile-worker";
import type pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type Embedder, toPgVector } from "../src/embed.ts";
import { nextRerankAt } from "../src/matching.ts";
import { createTaskList } from "../src/tasks.ts";
import { connectionString, freshDatabase } from "./db.ts";

const unit = (i: number) => Array.from({ length: 384 }, (_, k) => (k === i ? 1 : 0.01));
const embedder: Embedder = {
  model: "fake-embed",
  embedPassages: async (t) => t.map(() => unit(0)),
  embedQuery: async () => unit(0),
};
let reranks = 0;
const cvLlm = {
  purpose: "cv",
  model: "fake-cv",
  generateObject: async ({ prompt }: { prompt: string }) => {
    reranks++;
    const jobs = [...prompt.matchAll(/^Posting (j\d+):$/gm)].map((m) => m[1]);
    return {
      results: jobs.map((job) => ({
        job,
        score: 81,
        matched: ["Python"],
        gaps: [],
        why: "You've built Python services.",
        evidence: ["x1", "nope"],
      })),
    };
  },
} as unknown as CvLlm;

const profile: Profile = {
  education: [],
  yearOfStudy: "penultimate",
  gradYear: 2028,
  skills: [{ name: "python", evidence: ["x1"] }],
  experience: [{ id: "x1", org: "A", role: "Intern", start: null, end: null, bullets: ["Python"] }],
  projects: [],
  preferences: {
    opportunityTypes: ["placement"],
    targetCountries: ["GB"],
    locations: [],
    remoteOk: true,
    sectors: [],
    workAuth: [],
    coopTermLengths: [],
    minSalary: null,
  },
};

let pool: pg.Pool;
const work = () => runOnce({ connectionString, taskList: createTaskList({ embedder, cvLlm }) });

async function job(id: string, o: { type?: string; country?: string; status?: string; axis?: number } = {}) {
  await pool.query(
    `INSERT INTO jobs (id, company_id, external_id, title, description_md, apply_url, place_ids, country_codes,
       work_mode, rule_type, rule_type_confidence, dedup_key, content_hash, simhash, raw_blob_key, status, closed_at,
       skills, enriched_hash, embedded_hash)
     VALUES ($1, 'c1', $1, 'Role ' || $1, 'd', 'https://x/' || $1, ARRAY[lower($3)], ARRAY[$3], 'onsite', $2, 1,
       'k' || $1, md5($1) || md5($1), 0, 'r', $4, CASE WHEN $4 = 'closed' THEN now() END, '{python}',
       md5($1) || md5($1), md5($1) || md5($1))`,
    [id, o.type ?? "placement", o.country ?? "GB", o.status ?? "open"],
  );
  await pool.query(
    `INSERT INTO job_embeddings (job_id, model, content_hash, embedding) VALUES ($1, 'fake-embed', 'h', $2)`,
    [id, toPgVector(unit(o.axis ?? 0))],
  );
}
const matched = async () =>
  (await pool.query(`SELECT job_id FROM matches WHERE user_id = 'u1' ORDER BY job_id`)).rows.map(
    (r) => r.job_id,
  );

beforeAll(async () => {
  pool = await freshDatabase();
  await pool.query(
    `INSERT INTO companies (id, name, ats_type, board_slug) VALUES ('c1','Acme','greenhouse','acme')`,
  );
  await pool.query(`INSERT INTO "user" (id, name, email) VALUES ('u1','S','s@x.com')`);
  await pool.query(
    `INSERT INTO profiles (user_id, profile, profile_hash, confirmed_at, year_of_study, grad_year, target_countries, wanted_types)
     VALUES ('u1', $1, 'ph1', now(), 'penultimate', 2028, '{GB}', '{placement}')`,
    [JSON.stringify(profile)],
  );
  await job("good");
  await job("far", { axis: 5 });
  await job("us", { country: "US" });
  await job("grad", { type: "graduate_scheme" });
  await job("closed", { status: "closed" });
  await job("applied");
  await job("thumbsdown");
  await pool.query(
    `INSERT INTO applications (id, user_id, job_id, mode) VALUES ('a1','u1','applied','manual')`,
  );
  await pool.query(`INSERT INTO match_feedback (user_id, job_id, signal) VALUES ('u1','thumbsdown',-1)`);
});
afterAll(() => pool.end());

describe("match_user", () => {
  it("applies the hard filters, embeds the profile, and adds reasons for the top matches", async () => {
    reranks = 0;
    await pool.query(`SELECT graphile_worker.add_job('match_user', json_build_object('userId', 'u1'))`);
    await work();
    expect(await matched()).toEqual(["far", "good"]);

    const { rows } = await pool.query(
      `SELECT job_id, llm_score, reasons, vector_score FROM matches WHERE user_id = 'u1' ORDER BY hybrid_score DESC`,
    );
    expect(rows[0].job_id).toBe("good");
    expect(rows[0].llm_score).toBe(81);
    expect(rows[0].reasons).toEqual({
      matched: ["Python"],
      gaps: [],
      why: "You've built Python services.",
      evidence: ["x1"],
    });
    const { rows: p } = await pool.query(`SELECT embedding_model FROM profiles WHERE user_id = 'u1'`);
    expect(p[0].embedding_model).toBe("fake-embed");
    expect(reranks).toBe(1);
  });

  it("reuses cached reasons instead of calling the model again", async () => {
    reranks = 0;
    await pool.query(`UPDATE matches SET llm_score = NULL, reasons = NULL WHERE user_id = 'u1'`);
    await pool.query(`SELECT graphile_worker.add_job('match_user', json_build_object('userId', 'u1'))`);
    await work();
    expect(reranks).toBe(0);
    const { rows } = await pool.query(
      `SELECT count(*)::int AS n FROM matches WHERE user_id = 'u1' AND llm_score = 81`,
    );
    expect(rows[0].n).toBe(2);
  });
});

describe("match_job", () => {
  it("adds a new job for profiles it passes, and ignores ones it doesn't", async () => {
    await job("fresh");
    await job("fresh-us", { country: "US" });
    await pool.query(`SELECT graphile_worker.add_job('match_job', json_build_object('jobId', 'fresh'))`);
    await pool.query(`SELECT graphile_worker.add_job('match_job', json_build_object('jobId', 'fresh-us'))`);
    reranks = 0;
    await work();
    expect(await matched()).toEqual(["far", "fresh", "good"]);
    expect(reranks).toBe(0);
    const { rows } = await pool.query(
      `SELECT key, run_at > now() AS later FROM graphile_worker.jobs WHERE task_identifier = 'rerank_user'`,
    );
    expect(rows).toEqual([{ key: "rerank:u1", later: true }]);
  });
});
describe("nextRerankAt", () => {
  it("picks the next 05:00 UTC, before the 07:00 digest", () => {
    expect(nextRerankAt(new Date("2026-11-23T01:00:00Z")).toISOString()).toBe("2026-11-23T05:00:00.000Z");
    expect(nextRerankAt(new Date("2026-11-23T05:00:00Z")).toISOString()).toBe("2026-11-24T05:00:00.000Z");
    expect(nextRerankAt(new Date("2026-11-23T18:30:00Z")).toISOString()).toBe("2026-11-24T05:00:00.000Z");
  });
});
