import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { runMigrations } from "graphile-worker";
import pg from "pg";

const base = process.env.TEST_DATABASE_URL ?? "postgres://tadpole:tadpole@localhost:5433/tadpole_test";

/** Turbo runs package tests in parallel, and @tadpole/db's tests drop their schema, so the worker uses its own database. */
export const connectionString = (() => {
  const u = new URL(base);
  u.pathname = `${u.pathname}_worker`;
  return u.toString();
})();

const migrationsFolder = join(
  dirname(createRequire(import.meta.url).resolve("@tadpole/db/package.json")),
  "migrations",
);

export async function freshDatabase(): Promise<pg.Pool> {
  const admin = new pg.Client({ connectionString: base });
  await admin.connect();
  const name = new URL(connectionString).pathname.slice(1);
  const { rowCount } = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [name]);
  if (!rowCount) await admin.query(`CREATE DATABASE "${name}"`);
  await admin.end();

  const pool = new pg.Pool({ connectionString });
  await pool.query("DROP SCHEMA IF EXISTS public, drizzle, graphile_worker CASCADE; CREATE SCHEMA public;");
  await migrate(drizzle(pool), { migrationsFolder });
  await runMigrations({ connectionString });
  return pool;
}
