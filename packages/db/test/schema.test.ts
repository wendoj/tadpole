// Spec §3.8. Runs against a freshly migrated database, so it tests the real migrations.
import { ENUMS } from "@tadpole/schema";
import type { PoolClient } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Db } from "../src/client.ts";
import { freshDb, hash, vec } from "./helpers.ts";

let db: Db;
const q = (text: string, values: unknown[] = []) => db.$client.query(text, values);

async function insertJob(id: string, over: Record<string, unknown> = {}) {
  const row: Record<string, unknown> = {
    id,
    company_id: "c1",
    external_id: `e-${id}`,
    title: `Job ${id}`,
    description_md: "desc",
    apply_url: `https://example.com/${id}`,
    place_ids: ["gb:london"],
    country_codes: ["GB"],
    work_mode: "onsite",
    rule_type: "placement",
    rule_type_confidence: 1,
    dedup_key: `k-${id}`,
    content_hash: hash(id),
    simhash: "0",
    raw_blob_key: `raw/${id}`,
    ...over,
  };
  const cols = Object.keys(row);
  await q(
    `INSERT INTO jobs (${cols.join(",")}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(",")})`,
    Object.values(row),
  );
}

beforeAll(async () => {
  db = await freshDb();
  await q(`INSERT INTO "user" (id, name, email) VALUES ('u1','A','a@x.com'), ('u2','B','b@x.com')`);
  await q(`INSERT INTO companies (id, name, ats_type, board_slug) VALUES ('c1','Acme','greenhouse','acme')`);
});

afterAll(async () => {
  await db?.$client.end();
});

describe("enum constraints match @tadpole/schema", () => {
  it("every value in ENUMS.opportunityTypes is accepted, anything else rejected", async () => {
    for (const [i, t] of ENUMS.opportunityTypes.entries()) {
      await insertJob(`enum${i}`, { rule_type: t });
    }
    await expect(insertJob("enumbad", { rule_type: "sophomore_thing" })).rejects.toThrow(/jobs_rule_type_ck/);
  });
});

describe("generated opportunity_type", () => {
  it("uses the LLM type when the rule was unsure, and a crawler re-upsert keeps it", async () => {
    await insertJob("g1", { rule_type: "summer_internship", rule_type_confidence: 0.7 });
    await q(`UPDATE jobs SET llm_type = 'placement' WHERE id = 'g1'`);
    await q(
      `INSERT INTO jobs (id, company_id, external_id, title, description_md, apply_url, work_mode, rule_type,
         rule_type_confidence, dedup_key, content_hash, simhash, raw_blob_key)
       VALUES ('ignored','c1','e-g1','Summer Placement','desc','https://example.com/g1','onsite','summer_internship',
         0.7,'k','${hash("g1")}',0,'raw')
       ON CONFLICT (company_id, external_id) DO UPDATE SET title = EXCLUDED.title, rule_type = EXCLUDED.rule_type,
         rule_type_confidence = EXCLUDED.rule_type_confidence, last_seen_at = now()`,
    );
    const { rows } = await q(`SELECT title, opportunity_type FROM jobs WHERE id = 'g1'`);
    expect(rows[0]).toEqual({ title: "Summer Placement", opportunity_type: "placement" });
  });

  it("uses the rule type when it was confident", async () => {
    await insertJob("g2", { rule_type: "spring_week", rule_type_confidence: 1, llm_type: "placement" });
    const { rows } = await q(`SELECT opportunity_type FROM jobs WHERE id = 'g2'`);
    expect(rows[0].opportunity_type).toBe("spring_week");
  });
});

describe("constraints reject bad data", () => {
  beforeAll(() => insertJob("bad"));
  const cases: [string, string, RegExp][] = [
    [
      "unknown ATS",
      `INSERT INTO companies (id,name,ats_type,board_slug) VALUES ('x','X','linkedin','x')`,
      /companies_ats_type_ck/,
    ],
    [
      "salary min > max",
      `UPDATE jobs SET salary_min_minor=3000000, salary_max_minor=2500000, salary_currency='GBP', salary_period='year' WHERE id='bad'`,
      /jobs_salary_ck/,
    ],
    ["salary without currency", `UPDATE jobs SET salary_min_minor=100 WHERE id='bad'`, /jobs_salary_ck/],
    ["closed without closed_at", `UPDATE jobs SET status='closed' WHERE id='bad'`, /jobs_closed_ck/],
    [
      "unknown eligible year",
      `UPDATE jobs SET eligible_years='{sophomore}' WHERE id='bad'`,
      /jobs_eligible_years_ck/,
    ],
    ["self duplicate", `UPDATE jobs SET duplicate_of='bad' WHERE id='bad'`, /jobs_not_self_dup_ck/],
    [
      "feedback signal out of range",
      `INSERT INTO match_feedback (user_id,job_id,signal) VALUES ('u1','bad',5)`,
      /match_feedback_signal_ck/,
    ],
    [
      "profile with no target country",
      `INSERT INTO profiles (user_id,profile,profile_hash,target_countries,wanted_types) VALUES ('u2','{}','h','{}','{placement}')`,
      /profiles_target_countries_ck/,
    ],
  ];
  it.each(cases)("%s", async (_name, sql, err) => {
    await expect(q(sql)).rejects.toThrow(err);
  });

  it("accepts valid salary and close/reopen", async () => {
    await q(
      `UPDATE jobs SET salary_min_minor=2500000, salary_max_minor=3000000, salary_currency='GBP', salary_period='year' WHERE id='bad'`,
    );
    await q(`UPDATE jobs SET status='closed', closed_at=now() WHERE id='bad'`);
    await q(`UPDATE jobs SET status='open', closed_at=NULL WHERE id='bad'`);
  });
});

describe("simhash near-duplicate lookup", () => {
  it("finds jobs within Hamming distance 3", async () => {
    await insertJob("s1", { simhash: "255" }); // 0b11111111
    await insertJob("s2", { simhash: "248" }); // 3 bits differ
    await insertJob("s3", { simhash: "0" }); // 8 bits differ from s1
    const { rows } = await q(
      `SELECT id FROM jobs WHERE company_id='c1' AND id <> 's1' AND id IN ('s2','s3')
         AND bit_count((simhash # 255::bigint)::bit(64)) <= 3`,
    );
    expect(rows.map((r) => r.id)).toEqual(["s2"]);
  });
});

describe("matching funnel", () => {
  it("returns the full LIMIT with the HNSW index forced on (spec §3.4)", async () => {
    // 600 jobs; only every 10th is a GB placement, so the filter keeps ~10%.
    await q(`
      INSERT INTO jobs (id, company_id, external_id, title, description_md, apply_url, place_ids, country_codes,
        work_mode, rule_type, rule_type_confidence, dedup_key, content_hash, simhash, raw_blob_key)
      SELECT 'f'||g, 'c1', 'ef'||g, 'J', 'd', 'https://x/'||g,
        CASE WHEN g % 10 = 0 THEN '{gb:london}'::text[] ELSE '{us:ny:new-york}' END,
        CASE WHEN g % 10 = 0 THEN '{GB}'::text[] ELSE '{US}' END,
        'onsite', CASE WHEN g % 10 = 0 THEN 'placement' ELSE 'graduate_scheme' END, 1,
        'kf'||g, md5(g::text)||md5(g::text), g, 'raw'
      FROM generate_series(1, 600) g`);
    await q(`
      INSERT INTO job_embeddings (job_id, model, content_hash, embedding)
      SELECT id, 'm', content_hash,
        (SELECT array_agg(sin(substr(j.id, 2)::float * i))::vector FROM generate_series(1, 1536) i)
      FROM jobs j WHERE id LIKE 'f%'`);
    await q("ANALYZE");

    const client: PoolClient = await db.$client.connect();
    const funnel = `
      WITH cand AS MATERIALIZED (
        SELECT j.id, j.opportunity_type, j.country_codes, e.embedding <=> $1 AS dist
        FROM job_embeddings e JOIN jobs j ON j.id = e.job_id
        WHERE e.model = 'm' AND j.status = 'open' AND j.duplicate_of IS NULL
          AND j.opportunity_type = ANY($2) AND j.country_codes && $3
        ORDER BY e.embedding <=> $1 LIMIT 50)
      SELECT * FROM cand ORDER BY dist`;
    try {
      await client.query("BEGIN");
      await client.query("SET LOCAL enable_seqscan = off");
      await client.query("SET LOCAL hnsw.iterative_scan = relaxed_order");
      await client.query("SET LOCAL hnsw.ef_search = 400");
      const { rows } = await client.query(funnel, [vec(42), ["placement"], ["GB"]]);
      expect(rows).toHaveLength(50);
      expect(rows.every((r) => r.opportunity_type === "placement" && r.country_codes[0] === "GB")).toBe(true);
      const dists = rows.map((r) => Number(r.dist));
      expect(dists).toEqual([...dists].sort((a, b) => a - b));
    } finally {
      await client.query("ROLLBACK");
      client.release();
    }
  });
});

describe("user deletion", () => {
  it("removes every personal row, anonymises llm_calls and keeps jobs", async () => {
    await insertJob("d1");
    await q(`INSERT INTO cv_files (id,user_id,blob_key,sha256,size_bytes) VALUES ('cv1','u1','k','s',1000)`);
    await q(
      `INSERT INTO profiles (user_id,profile,profile_hash,source_cv_id,target_countries,wanted_types)
       VALUES ('u1','{}','ph','cv1','{GB}','{placement}')`,
    );
    await q(
      `INSERT INTO matches (user_id,job_id,vector_score,skill_score,recency_score,hybrid_score,profile_hash)
       VALUES ('u1','d1',0.8,0.5,1,0.7,'ph')`,
    );
    await q(`INSERT INTO rerank_cache VALUES ('u1','ph','${hash("d1")}','rr@v1','{}',now())`);
    await q(`INSERT INTO saved_jobs (user_id,job_id) VALUES ('u1','d1')`);
    await q(`INSERT INTO match_feedback (user_id,job_id,signal) VALUES ('u1','d1',1)`);
    await q(`INSERT INTO applications (id,user_id,job_id,mode) VALUES ('a1','u1','d1','auto')`);
    await q(`INSERT INTO application_events (id,application_id,type) VALUES ('ev1','a1','created')`);
    await q(
      `INSERT INTO notifications (id,user_id,kind,dedup_key,job_id) VALUES ('n1','u1','deadline_7d','deadline_7d:d1','d1')`,
    );
    await q(
      `INSERT INTO llm_calls (id,user_id,feature,model,prompt_version,input_tokens,output_tokens,latency_ms,ok)
       VALUES ('l1','u1','rerank','m','rr@v1',10,10,5,true)`,
    );

    await expect(
      q(
        `INSERT INTO notifications (id,user_id,kind,dedup_key) VALUES ('n2','u1','deadline_7d','deadline_7d:d1')`,
      ),
    ).rejects.toThrow(/notifications_user_dedup_unique/);
    await expect(q(`DELETE FROM jobs WHERE id='d1'`)).rejects.toThrow(/applications_job_id/);

    await q(`DELETE FROM "user" WHERE id='u1'`);
    const { rows } = await q(`SELECT
      (SELECT count(*) FROM cv_files WHERE user_id='u1')::int cv,
      (SELECT count(*) FROM profiles WHERE user_id='u1')::int prof,
      (SELECT count(*) FROM matches WHERE user_id='u1')::int m,
      (SELECT count(*) FROM rerank_cache WHERE user_id='u1')::int rr,
      (SELECT count(*) FROM saved_jobs WHERE user_id='u1')::int s,
      (SELECT count(*) FROM match_feedback WHERE user_id='u1')::int f,
      (SELECT count(*) FROM applications WHERE user_id='u1')::int a,
      (SELECT count(*) FROM application_events WHERE application_id='a1')::int ev,
      (SELECT count(*) FROM notifications WHERE user_id='u1')::int n,
      (SELECT count(*) FROM llm_calls WHERE id='l1' AND user_id IS NULL)::int llm_anon,
      (SELECT count(*) FROM jobs WHERE id='d1')::int job_kept`);
    expect(rows[0]).toEqual({
      cv: 0,
      prof: 0,
      m: 0,
      rr: 0,
      s: 0,
      f: 0,
      a: 0,
      ev: 0,
      n: 0,
      llm_anon: 1,
      job_kept: 1,
    });
  });
});

describe("application state machine", () => {
  it("compare-and-set lets only the first transition win", async () => {
    await insertJob("sm1");
    await q(
      `INSERT INTO applications (id,user_id,job_id,mode,status) VALUES ('a2','u2','sm1','auto','verifying')`,
    );
    const cas = `UPDATE applications SET status='generating' WHERE id='a2' AND status='verifying' RETURNING id`;
    expect((await q(cas)).rowCount).toBe(1);
    expect((await q(cas)).rowCount).toBe(0);
  });
});

describe("crawl lease", () => {
  it("two claims over 11 companies with LIMIT 6 return 6 and 5, disjoint", async () => {
    await q(
      `INSERT INTO companies (id,name,ats_type,board_slug) SELECT 'lc'||g,'C','lever','lc'||g FROM generate_series(1,10) g`,
    );
    const claim = `
      WITH due AS MATERIALIZED (
        SELECT id FROM companies
        WHERE enabled AND (crawl_lease_until IS NULL OR crawl_lease_until < now())
        ORDER BY last_crawled_at NULLS FIRST LIMIT 6 FOR UPDATE SKIP LOCKED)
      UPDATE companies c SET crawl_lease_until = now() + interval '10 minutes'
      FROM due WHERE c.id = due.id RETURNING c.id`;
    const first = (await q(claim)).rows.map((r) => r.id);
    const second = (await q(claim)).rows.map((r) => r.id);
    expect(first).toHaveLength(6);
    expect(second).toHaveLength(5);
    expect(first.filter((id) => second.includes(id))).toEqual([]);
  });
});
