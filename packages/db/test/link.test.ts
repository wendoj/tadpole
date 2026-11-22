import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "../src/client.ts";
import { linkAnonymousData } from "../src/link.ts";
import { freshDb, hash } from "./helpers.ts";

let db: Db;
const q = (text: string, values: unknown[] = []) => db.$client.query(text, values);
const link = async (anon: string, user: string) => {
  const c = await db.$client.connect();
  try {
    return await linkAnonymousData(c, anon, user);
  } finally {
    c.release();
  }
};
const count = async (table: string, userId: string) =>
  Number((await q(`SELECT count(*) FROM ${table} WHERE user_id = $1`, [userId])).rows[0].count);

async function seedAnon(id: string, sha = "s1") {
  await q(
    `INSERT INTO "user" (id, name, email, is_anonymous, age_confirmed_at) VALUES ($1, 'Anonymous', $1 || '@anon.invalid', true, now())`,
    [id],
  );
  await q(
    `INSERT INTO cv_files (id, user_id, blob_key, sha256, size_bytes) VALUES ($1 || '-cv', $1, 'k', $2, 10)`,
    [id, sha],
  );
  await q(
    `INSERT INTO profiles (user_id, profile, profile_hash, source_cv_id, target_countries, wanted_types)
     VALUES ($1, '{"a":1}', 'ph', $1 || '-cv', '{GB}', '{placement}')`,
    [id],
  );
  await q(
    `INSERT INTO matches (user_id, job_id, vector_score, skill_score, recency_score, hybrid_score, profile_hash)
     VALUES ($1, 'j1', 0.8, 0.5, 1, 0.7, 'ph')`,
    [id],
  );
  await q(`INSERT INTO rerank_cache VALUES ($1, 'ph', $2, 'rr@v1', '{}', now())`, [id, hash("j1")]);
  await q(`INSERT INTO saved_jobs (user_id, job_id) VALUES ($1, 'j1')`, [id]);
  await q(`INSERT INTO apply_clicks (user_id, job_id) VALUES ($1, 'j1')`, [id]);
}

beforeAll(async () => {
  db = await freshDb();
  await q(`INSERT INTO companies (id, name, ats_type, board_slug) VALUES ('c1','Acme','greenhouse','acme')`);
  await q(`INSERT INTO jobs (id, company_id, external_id, title, description_md, apply_url, work_mode, rule_type,
    rule_type_confidence, dedup_key, content_hash, simhash, raw_blob_key)
    VALUES ('j1','c1','e1','T','d','https://x/1','onsite','placement',1,'k','${hash("j1")}',0,'r')`);
});
beforeEach(async () => {
  await q(`DELETE FROM "user"`);
});
afterAll(() => db.$client.end());

describe("linkAnonymousData", () => {
  it("moves everything to a new account, then the anonymous user can be deleted with nothing left", async () => {
    await seedAnon("anon1");
    await q(`INSERT INTO "user" (id, name, email) VALUES ('real1', 'Real', 'r@x.com')`);
    expect(await link("anon1", "real1")).toEqual({ movedProfile: true });
    await q(`DELETE FROM "user" WHERE id = 'anon1'`);

    for (const t of ["cv_files", "profiles", "matches", "rerank_cache", "saved_jobs", "apply_clicks"]) {
      expect(await count(t, "real1"), t).toBe(1);
      expect(await count(t, "anon1"), t).toBe(0);
    }
    const { rows } = await q(
      `SELECT age_confirmed_at IS NOT NULL AS confirmed FROM "user" WHERE id = 'real1'`,
    );
    expect(rows[0].confirmed).toBe(true);
  });

  it("keeps the existing account's profile and adds the anonymous CV as a second file", async () => {
    await seedAnon("anon2", "s2");
    await q(`INSERT INTO "user" (id, name, email) VALUES ('real2', 'Real', 'r2@x.com')`);
    await q(
      `INSERT INTO cv_files (id, user_id, blob_key, sha256, size_bytes) VALUES ('real2-cv', 'real2', 'k', 's0', 10)`,
    );
    await q(`INSERT INTO profiles (user_id, profile, profile_hash, source_cv_id, target_countries, wanted_types)
      VALUES ('real2', '{"mine":1}', 'own', 'real2-cv', '{GB}', '{spring_week}')`);

    expect(await link("anon2", "real2")).toEqual({ movedProfile: false });
    await q(`DELETE FROM "user" WHERE id = 'anon2'`);

    expect(await count("cv_files", "real2")).toBe(2);
    const { rows } = await q(`SELECT profile_hash FROM profiles WHERE user_id = 'real2'`);
    expect(rows[0].profile_hash).toBe("own");
    expect(await count("matches", "real2")).toBe(0);
    expect(await count("saved_jobs", "real2")).toBe(1);
  });

  it("does not duplicate a CV the account already has", async () => {
    await seedAnon("anon3", "same");
    await q(`INSERT INTO "user" (id, name, email) VALUES ('real3', 'Real', 'r3@x.com')`);
    await q(
      `INSERT INTO cv_files (id, user_id, blob_key, sha256, size_bytes) VALUES ('real3-cv', 'real3', 'k', 'same', 10)`,
    );
    await link("anon3", "real3");
    expect(await count("cv_files", "real3")).toBe(1);
  });
});
