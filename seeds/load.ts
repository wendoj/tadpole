// Loads seeds/companies.csv into the companies table. Safe to re-run: existing
// (ats_type, board_slug) pairs are updated in place.
// With --sql it prints the same upserts as SQL instead, for databases reachable only through psql
// (infra/dokploy.md, step 6).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import pg from "pg";

const [header, ...lines] = readFileSync(new URL("./companies.csv", import.meta.url), "utf8")
  .trim()
  .split("\n");
if (header !== "name,ats_type,board_slug,careers_url,sectors,domain")
  throw new Error(`unexpected header: ${header}`);

const UPSERT = `INSERT INTO companies (id, name, ats_type, board_slug, careers_url, sectors, domain)
       VALUES ($1, $2, $3, $4, NULLIF($5, ''), $6, NULLIF($7, ''))
       ON CONFLICT (ats_type, board_slug) DO UPDATE
         SET name = EXCLUDED.name, careers_url = EXCLUDED.careers_url, sectors = EXCLUDED.sectors,
           domain = EXCLUDED.domain`;

const rows = lines.map((line) => {
  const [name, ats, slug, careersUrl, sectors, domain] = line.split(",");
  if (!name || !ats || !slug) throw new Error(`bad row: ${line}`);
  // Stable id from the natural key, so ids match across environments.
  const id = `co_${createHash("sha256").update(`${ats}:${slug}`).digest("hex").slice(0, 20)}`;
  return [
    id,
    name,
    ats,
    slug,
    careersUrl ?? "",
    (sectors ?? "").split(";").filter(Boolean),
    domain ?? "",
  ] as const;
});

if (process.argv.includes("--sql")) {
  const lit = (v: string | readonly string[]): string =>
    typeof v === "string" ? `'${v.replaceAll("'", "''")}'` : `ARRAY[${v.map(lit).join(",")}]::text[]`;
  const out = ["BEGIN;"];
  for (const r of rows) out.push(`${UPSERT.replace(/\$(\d)/g, (_, i) => lit(r[Number(i) - 1] as string))};`);
  out.push("COMMIT;");
  console.log(out.join("\n"));
} else {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    for (const r of rows) await client.query(UPSERT, [...r]);
    console.log(`loaded ${rows.length} companies`);
  } finally {
    await client.end();
  }
}
