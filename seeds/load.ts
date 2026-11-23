// Loads seeds/companies.csv into the companies table. Safe to re-run: existing
// (ats_type, board_slug) pairs are updated in place.
// The board slugs are unverified starting points; M1 builds and checks the real UK list.

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

const [header, ...lines] = readFileSync(new URL("./companies.csv", import.meta.url), "utf8")
  .trim()
  .split("\n");
if (header !== "name,ats_type,board_slug,careers_url,sectors,domain")
  throw new Error(`unexpected header: ${header}`);

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  for (const line of lines) {
    const [name, ats, slug, careersUrl, sectors, domain] = line.split(",");
    if (!name || !ats || !slug) throw new Error(`bad row: ${line}`);
    // Stable id from the natural key, so ids match across environments.
    const id = `co_${createHash("sha256").update(`${ats}:${slug}`).digest("hex").slice(0, 20)}`;
    await client.query(
      `INSERT INTO companies (id, name, ats_type, board_slug, careers_url, sectors, domain)
       VALUES ($1, $2, $3, $4, NULLIF($5, ''), $6, NULLIF($7, ''))
       ON CONFLICT (ats_type, board_slug) DO UPDATE
         SET name = EXCLUDED.name, careers_url = EXCLUDED.careers_url, sectors = EXCLUDED.sectors,
           domain = EXCLUDED.domain`,
      [id, name, ats, slug, careersUrl ?? "", (sectors ?? "").split(";").filter(Boolean), domain ?? ""],
    );
  }
  console.log(`loaded ${lines.length} companies`);
} finally {
  await client.end();
}
