import { createLlms, type JobsLlm, type LlmCall } from "@tadpole/llm";
import { run } from "graphile-worker";
import pg from "pg";
import { ulid } from "ulid";
import { localEmbedder } from "./embed.ts";
import { createTaskList, crontab } from "./tasks.ts";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");

const pool = new pg.Pool({ connectionString, max: 2 });
const recordCall = (c: LlmCall) => {
  pool
    .query(
      `INSERT INTO llm_calls (id, user_id, feature, model, prompt_version, input_tokens, output_tokens, latency_ms, ok)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        ulid(),
        c.userId ?? null,
        c.feature,
        c.model,
        c.promptVersion,
        c.inputTokens,
        c.outputTokens,
        c.latencyMs,
        c.ok,
      ],
    )
    .catch((err) => console.error("failed to record llm call", err));
};

let jobsLlm: JobsLlm | undefined;
try {
  jobsLlm = createLlms(process.env, recordCall).jobs;
} catch (err) {
  console.warn(`LLM not configured, job_enrich will wait in the queue: ${(err as Error).message}`);
}

const runner = await run({
  connectionString,
  concurrency: Number(process.env.WORKER_CONCURRENCY ?? 4),
  taskList: createTaskList({ jobsLlm, embedder: localEmbedder() }),
  crontab,
  // graphile-worker handles SIGINT/SIGTERM and finishes in-flight jobs.
});

await runner.promise;
await pool.end();
