// The crawler enqueues with raw SQL (graphile_worker.add_job, see services/crawler
// internal/store/queries.sql). These tests use that exact SQL shape, then check the
// worker picks the job up, validates the payload, and collapses duplicates by job_key.
import { TASK_NAMES } from "@tadpole/schema";
import { parseCrontab, runOnce, type Task } from "graphile-worker";
import type pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Embedder } from "../src/embed.ts";
import { createTaskList, crontab } from "../src/tasks.ts";
import { connectionString, freshDatabase } from "./db.ts";

const fakeEmbedder: Embedder = {
  model: "fake",
  embedPassages: async (texts) => texts.map(() => Array(384).fill(0.05)),
  embedQuery: async () => Array(384).fill(0.05),
};

let pool: pg.Pool;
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
  pool = await freshDatabase();
});
afterAll(() => pool.end());

describe("task registry", () => {
  it("registers every task in @tadpole/schema when the LLM is configured", () => {
    const tasks = createTaskList({
      jobsLlm: {} as never,
      cvLlm: {} as never,
      blobs: {} as never,
      embedder: fakeEmbedder,
    });
    expect(Object.keys(tasks).sort()).toEqual([...TASK_NAMES].sort());
  });
  it("leaves llm tasks out without an LLM, so their jobs wait instead of failing", () => {
    expect(Object.keys(createTaskList({ embedder: fakeEmbedder }))).not.toEqual(
      expect.arrayContaining(["job_enrich"]),
    );
    expect(Object.keys(createTaskList({ embedder: fakeEmbedder }))).not.toContain("profile_build");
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
    await runOnce({ connectionString, taskList: { job_enrich: capture } });
    expect(seen).toEqual([{ jobId: "j1", contentHash: hash }]);
    expect(await pending()).toBe(0);
  });

  it("completes (does not retry) a job whose payload fails validation", async () => {
    await enqueueEnrich("j2", "not-a-hash");
    await runOnce({
      connectionString,
      taskList: createTaskList({ jobsLlm: {} as never, embedder: fakeEmbedder }),
    });
    expect(await pending()).toBe(0);
  });
});
