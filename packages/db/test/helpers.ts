import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { createDb, type Db } from "../src/client.ts";
import { EMBEDDING_DIMENSIONS } from "../src/schema/jobs.ts";

const migrationsFolder = join(dirname(fileURLToPath(import.meta.url)), "..", "migrations");

export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? "postgres://tadpole:tadpole@localhost:5433/tadpole_test";

/** Drops everything and applies migrations from scratch. Tests own tadpole_test exclusively. */
export async function freshDb(): Promise<Db> {
  const db = createDb(TEST_DATABASE_URL, 4);
  await db.$client.query("DROP SCHEMA IF EXISTS public, drizzle CASCADE; CREATE SCHEMA public;");
  await migrate(db, { migrationsFolder });
  return db;
}

export const hash = (s: string) => s.padEnd(64, "0").slice(0, 64);

/** Deterministic 384-dim vector literal. */
export const vec = (seed: number) =>
  `[${Array.from({ length: EMBEDDING_DIMENSIONS }, (_, i) => Math.sin(seed * (i + 1)).toFixed(6)).join(",")}]`;
