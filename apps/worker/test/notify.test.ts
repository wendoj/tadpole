import { runOnce } from "graphile-worker";
import type pg from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Email } from "../src/email.ts";
import type { Embedder } from "../src/embed.ts";
import { createTaskList } from "../src/tasks.ts";
import { connectionString, freshDatabase } from "./db.ts";

const embedder = { model: "x" } as Embedder;
let sent: Email[] = [];
let failNext = false;
let pool: pg.Pool;

const run = async (task: "digest_daily" | "alerts_deadlines") => {
  await pool.query(`SELECT graphile_worker.add_job($1, '{}'::json, max_attempts := 1)`, [task]);
  await runOnce({
    connectionString,
    taskList: createTaskList({
      embedder,
      sendEmail: async (e) => {
        if (failNext) {
          failNext = false;
          throw new Error("resend down");
        }
        sent.push(e);
      },
    }),
  });
};

async function user(id: string, o: { anon?: boolean; alerts?: boolean } = {}) {
  await pool.query(
    `INSERT INTO "user" (id, name, email, is_anonymous) VALUES ($1, 'S', $1 || '@x.com', $2)`,
    [id, o.anon ?? false],
  );
  await pool.query(
    `INSERT INTO profiles (user_id, profile, profile_hash, confirmed_at, year_of_study, grad_year, target_countries, wanted_types, alerts_enabled)
     VALUES ($1, '{}', 'ph', now(), 'penultimate', 2028, '{GB}', '{placement}', $2)`,
    [id, o.alerts ?? true],
  );
}

async function job(id: string, o: { seen?: string; closes?: string } = {}) {
  await pool.query(
    `INSERT INTO jobs (id, company_id, external_id, title, description_md, apply_url, country_codes, work_mode,
       rule_type, rule_type_confidence, dedup_key, content_hash, simhash, raw_blob_key, first_seen_at, closes_at)
     VALUES ($1, 'c1', $1, 'Role ' || $1, 'd', 'https://x/' || $1, '{GB}', 'onsite', 'placement', 1,
       'k' || $1, md5($1) || md5($1), 0, 'r', now() - $2::interval, now() + $3::interval)`,
    [id, o.seen ?? "0 days", o.closes ?? null],
  );
}

async function match(userId: string, jobId: string, score: number, notified = false) {
  await pool.query(
    `INSERT INTO matches (user_id, job_id, vector_score, skill_score, recency_score, hybrid_score, profile_hash,
       llm_score, reasons, notified_at)
     VALUES ($1, $2, 0.5, 0.5, 0.5, 0.5, 'ph', $3::smallint, '{}'::jsonb, CASE WHEN $4 THEN now() END)`,
    [userId, jobId, score, notified],
  );
}

beforeAll(async () => {
  pool = await freshDatabase();
  await pool.query(
    `INSERT INTO companies (id, name, ats_type, board_slug) VALUES ('c1','Acme','greenhouse','acme')`,
  );
  await user("reader");
  await user("quiet", { alerts: false });
  await user("anon", { anon: true });
  await user("saver");
  for (const id of ["new", "low", "old", "seen", "week", "day", "applied", "far"]) {
    await job(id, {
      seen: id === "old" ? "10 days" : "0 days",
      closes: { week: "3 days", day: "12 hours", applied: "3 days", far: "20 days" }[id],
    });
  }
  await match("reader", "new", 80);
  await match("reader", "low", 40);
  await match("reader", "old", 90);
  await match("reader", "seen", 85, true);
  await match("quiet", "new", 80);
  await match("anon", "new", 80);
  await match("saver", "day", 75, true);
  await pool.query(
    `INSERT INTO saved_jobs (user_id, job_id) VALUES ('saver','week'), ('saver','applied'), ('saver','far')`,
  );
  await pool.query(
    `INSERT INTO apply_clicks (user_id, job_id, prompt_state) VALUES ('saver','applied','yes')`,
  );
});
beforeEach(() => {
  sent = [];
});
afterAll(() => pool.end());

describe("digest_daily", () => {
  it("emails signed-up users with alerts on about new, well-scored roles, once a day", async () => {
    await run("digest_daily");
    expect(sent.map((e) => e.to)).toEqual(["reader@x.com"]);
    expect(sent[0]?.subject).toBe("A new role fits your CV");
    expect(sent[0]?.text).toContain("Role new, Acme");
    expect(sent[0]?.text).toContain("/go/new");
    expect(sent[0]?.text).not.toMatch(/Role (low|old|seen)/);
    const { rows } = await pool.query(
      `SELECT notified_at IS NOT NULL AS n FROM matches WHERE user_id = 'reader' AND job_id = 'new'`,
    );
    expect(rows[0].n).toBe(true);
    await run("digest_daily");
    expect(sent).toHaveLength(1);
  });
});

describe("alerts_deadlines", () => {
  it("lets a failed send be retried, then alerts once for saved or matched roles closing soon", async () => {
    failNext = true;
    await run("alerts_deadlines");
    expect(sent).toHaveLength(0);
    await run("alerts_deadlines");
    expect(sent.map((e) => e.to)).toEqual(["saver@x.com"]);
    expect(sent[0]?.text).toContain("Role week");
    expect(sent[0]?.text).toContain("Role day");
    expect(sent[0]?.text).not.toMatch(/Role (applied|far)/);
    const { rows } = await pool.query(
      `SELECT dedup_key FROM notifications WHERE user_id = 'saver' ORDER BY dedup_key`,
    );
    expect(rows.map((r) => r.dedup_key)).toEqual(["deadline_1d:day", "deadline_7d:week"]);
    await run("alerts_deadlines");
    expect(sent).toHaveLength(1);
  });
});
