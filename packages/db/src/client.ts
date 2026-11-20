import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema/index.ts";

export type Db = NodePgDatabase<typeof schema> & { $client: pg.Pool };

export function createDb(connectionString = process.env.DATABASE_URL, max = 10): Db {
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  const pool = new pg.Pool({ connectionString, max });
  return drizzle(pool, { schema }) as Db;
}

export async function pingDb(db: Db): Promise<boolean> {
  try {
    await db.$client.query("SELECT 1");
    return true;
  } catch {
    return false;
  }
}
