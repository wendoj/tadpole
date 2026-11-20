// Installs or upgrades the graphile_worker schema. The crawler waits for this
// before its first scheduled crawl, because it enqueues with graphile_worker.add_job.
import { runMigrations } from "graphile-worker";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");
await runMigrations({ connectionString });
console.log("graphile_worker migrations applied");
