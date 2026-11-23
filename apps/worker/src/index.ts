import { type CvLlm, costMicroUsd, createLlms, isPriced, type JobsLlm, type LlmCall } from "@tadpole/llm";
import { blobStoreFromEnv } from "@tadpole/storage";
import { run } from "graphile-worker";
import pg from "pg";
import { ulid } from "ulid";
import { localEmbedder } from "./embed.ts";
import { createTaskList, crontab } from "./tasks.ts";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");

const pool = new pg.Pool({ connectionString, max: 2 });
const unpriced = new Set<string>();
const recordCall = (c: LlmCall) => {
  if (!isPriced(c.model) && !unpriced.has(c.model)) {
    unpriced.add(c.model);
    console.warn(`no price for ${c.model}; llm_calls will record its cost as 0`);
  }
  pool
    .query(
      `INSERT INTO llm_calls (id, user_id, feature, model, prompt_version, input_tokens, output_tokens, cost_micro_usd, latency_ms, ok)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        ulid(),
        c.userId ?? null,
        c.feature,
        c.model,
        c.promptVersion,
        c.inputTokens,
        c.outputTokens,
        costMicroUsd(c.model, c.inputTokens, c.outputTokens),
        c.latencyMs,
        c.ok,
      ],
    )
    .catch((err) => console.error("failed to record llm call", err));
};

let jobsLlm: JobsLlm | undefined;
let cvLlm: CvLlm | undefined;
try {
  ({ jobs: jobsLlm, cv: cvLlm } = createLlms(process.env, recordCall));
} catch (err) {
  console.warn(
    `LLM not configured, job_enrich and profile_build will wait in the queue: ${(err as Error).message}`,
  );
}

const runner = await run({
  connectionString,
  concurrency: Number(process.env.WORKER_CONCURRENCY ?? 4),
  taskList: createTaskList({ jobsLlm, cvLlm, embedder: localEmbedder(), blobs: blobStoreFromEnv() }),
  crontab,
  // graphile-worker handles SIGINT/SIGTERM and finishes in-flight jobs.
});

await runner.promise;
await pool.end();
