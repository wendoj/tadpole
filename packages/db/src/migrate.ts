// Applies Drizzle migrations. Used by `pnpm db:migrate` and by the web container before it starts.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { createDb } from "./client.ts";

const migrationsFolder = join(dirname(fileURLToPath(import.meta.url)), "..", "migrations");

const db = createDb(process.env.DATABASE_URL, 1);
try {
  await migrate(db, { migrationsFolder });
  console.log("migrations applied");
} finally {
  await db.$client.end();
}
