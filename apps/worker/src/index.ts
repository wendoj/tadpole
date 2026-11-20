import { run } from "graphile-worker";
import { crontab, taskList } from "./tasks.ts";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");

const runner = await run({
  connectionString,
  concurrency: Number(process.env.WORKER_CONCURRENCY ?? 4),
  taskList,
  crontab,
  // graphile-worker handles SIGINT/SIGTERM and finishes in-flight jobs.
});

await runner.promise;
