// The crawler enqueues with raw SQL (graphile_worker.add_job, see services/crawler
// internal/store/queries.sql). This test uses that exact SQL shape, then checks the
// worker picks the job up, validates the payload, and collapses duplicates by job_key.
import { TASK_NAMES } from "@tadpole/schema";
import { parseCrontab, runMigrations, runOnce, type Task } from "graphile-worker";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { crontab, taskList } from "../src/tasks.ts";

const connectionString =
  process.env.TEST_DATABASE_URL ?? "postgres://tadpole:tadpole@localhost:5433/tadpole_test";
const pool = new pg.Pool({ connectionString });
const hash = "b".repeat(64);
const enqueueEnrich = (jobId: string, contentHash: string) =>
  pool.query(
    `SELECT graphile_worker.add_job('job_enrich',
       json_build_object('jobId', $1::text, 'contentHash', $2::text),
       job_key => 'enrich:' || $1::text)`,
    [jobId, contentHash],
  );
const pending = async () =>
  Number((await pool.query("SELECT count(*) FROM graphile_worker.jobs")).rows[0].count);

beforeAll(async () => {
  await pool.query("DROP SCHEMA IF EXISTS graphile_worker CASCADE");
  await runMigrations({ connectionString });
});
afterAll(() => pool.end());

describe("task registry", () => {
  it("registers a handler for every task in @tadpole/schema", () => {
    expect(Object.keys(taskList).sort()).toEqual([...TASK_NAMES].sort());
  });
  it("crontab parses the way the runner parses it, and only names registered tasks", () => {
    const items = parseCrontab(crontab);
    expect(items).toHaveLength(3);
    for (const item of items) expect(TASK_NAMES).toContain(item.task);
  });
});

describe("crawler → worker handoff", () => {
  it("collapses repeated enqueues for one job via job_key", async () => {
    await enqueueEnrich("j1", hash);
    await enqueueEnrich("j1", hash);
    expect(await pending()).toBe(1);
  });

  it("runs job_enrich with the parsed payload", async () => {
    const seen: unknown[] = [];
    const capture: Task = async (payload) => {
      seen.push(payload);
    };
    await runOnce({ connectionString, taskList: { ...taskList, job_enrich: capture } });
    expect(seen).toEqual([{ jobId: "j1", contentHash: hash }]);
    expect(await pending()).toBe(0);
  });

  it("completes (does not retry) a job whose payload fails validation", async () => {
    await enqueueEnrich("j2", "not-a-hash");
    await runOnce({ connectionString, taskList });
    expect(await pending()).toBe(0);
  });
});
