import { type AnyColumn, type SQL, sql } from "drizzle-orm";
import { timestamp } from "drizzle-orm/pg-core";

const quote = (v: string) => `'${v.replaceAll("'", "''")}'`;

/** `col IN ('a','b')`. Values are compile-time constants from @tadpole/schema, inlined into the DDL. */
export const inList = (col: AnyColumn, values: readonly string[]): SQL =>
  sql`${col} IN (${sql.raw(values.map(quote).join(", "))})`;

/** `col <@ ARRAY['a','b']::text[]` for text[] columns limited to a set of values. */
export const subsetOf = (col: AnyColumn, values: readonly string[]): SQL =>
  sql`${col} <@ ARRAY[${sql.raw(values.map(quote).join(", "))}]::text[]`;

export const emptyArray = sql`'{}'`;

export const tstz = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });
export const createdAt = () => tstz("created_at").notNull().defaultNow();
export const updatedAt = () =>
  tstz("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());
