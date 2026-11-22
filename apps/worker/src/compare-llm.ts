// Re-runs job enrichment with a candidate model and reports how often it agrees with the
// results already cached from another model (spec §15 #1). Sends public postings only.
// Usage: OPENROUTER_API_KEY=... node --env-file-if-exists=../../.env src/compare-llm.ts <model> [limit]
import { createLlms, enrichJob, enrichJobModelVersion } from "@tadpole/llm";
import { JobEnrichment } from "@tadpole/schema";
import pg from "pg";

const [model, limitArg] = process.argv.slice(2);
const connectionString = process.env.DATABASE_URL;
const apiKey = process.env.OPENROUTER_API_KEY;
if (!model || !connectionString || !apiKey) {
  throw new Error("usage: compare-llm.ts <model> [limit]; DATABASE_URL and OPENROUTER_API_KEY must be set");
}
const limit = Number(limitArg ?? 50);

const { jobs: candidate } = createLlms({
  LLM_JOBS_BASE_URL: "https://openrouter.ai/api/v1",
  LLM_JOBS_API_KEY: apiKey,
  LLM_JOBS_MODEL: model,
  LLM_CV_API_KEY: "unused-the-cv-client-is-never-called",
  LLM_CV_MODEL: "unused",
});
const candidateVersion = enrichJobModelVersion(candidate);

const client = new pg.Client({ connectionString });
await client.connect();
const { rows } = await client.query(
  `SELECT DISTINCT ON (j.content_hash) j.title, j.description_md, j.locations_raw, c.name AS company,
          ec.result AS baseline, ec.model_version AS baseline_version
   FROM jobs j
   JOIN companies c ON c.id = j.company_id
   JOIN enrichment_cache ec ON ec.content_hash = j.content_hash AND ec.model_version <> $1
   ORDER BY j.content_hash, ec.created_at DESC
   LIMIT $2`,
  [candidateVersion, limit],
);
await client.end();

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const sameSet = (a: string[], b: string[]) => same([...a].sort(), [...b].sort());
const jaccard = (a: string[], b: string[]) => {
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 1 : a.filter((x) => b.includes(x)).length / union;
};

const checks: Record<string, (a: JobEnrichment, b: JobEnrichment) => number> = {
  opportunityType: (a, b) => Number(a.opportunityType === b.opportunityType),
  startSeason: (a, b) => Number(a.startSeason === b.startSeason),
  durationMonths: (a, b) => Number(a.durationMonths === b.durationMonths),
  eligibleYears: (a, b) => Number(sameSet(a.eligibleYears, b.eligibleYears)),
  gradYears: (a, b) => Number(a.gradYearMin === b.gradYearMin && a.gradYearMax === b.gradYearMax),
  rightToWork: (a, b) => Number(a.rightToWork === b.rightToWork),
  degreeReqs: (a, b) => Number(same(a.degreeReqs, b.degreeReqs)),
  skills: (a, b) => jaccard(a.skills, b.skills),
};
const totals: Record<string, number> = Object.fromEntries(Object.keys(checks).map((k) => [k, 0]));
let failures = 0;
let compared = 0;

for (const row of rows) {
  const baseline = JobEnrichment.safeParse(row.baseline);
  if (!baseline.success) continue;
  try {
    const result = await enrichJob(candidate, {
      company: row.company,
      title: row.title,
      locations: row.locations_raw,
      descriptionMd: row.description_md,
    });
    compared++;
    for (const [name, check] of Object.entries(checks))
      totals[name] = (totals[name] ?? 0) + check(result, baseline.data);
  } catch (err) {
    failures++;
    console.error(`${row.company} / ${row.title}: ${err instanceof Error ? err.message.slice(0, 200) : err}`);
  }
}

console.log(`${model} vs ${new Set(rows.map((r) => r.baseline_version)).size} cached model version(s)`);
console.log(`compared ${compared}, failed ${failures} of ${rows.length}`);
for (const [name, total] of Object.entries(totals)) {
  console.log(`${name.padEnd(16)} ${compared ? ((100 * total) / compared).toFixed(0) : "-"}%`);
}
