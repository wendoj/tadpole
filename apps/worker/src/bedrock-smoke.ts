// One real call per purpose, to check Bedrock access, structured output and cost before switching.
// The CV is the fictional fixture, never a real student's. Usage: node src/bedrock-smoke.ts
import { readFileSync } from "node:fs";
import { createLlms, enrichJob, type LlmCall, parseCv, redactCv } from "@tadpole/llm";
import pg from "pg";
import { pdfText } from "./tasks/profileBuild.ts";

const calls: LlmCall[] = [];
const { jobs, cv } = createLlms(process.env, (c) => calls.push(c));

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const { rows } = await db.query(
  `SELECT j.title, j.description_md, j.locations_raw, c.name FROM jobs j JOIN companies c ON c.id = j.company_id
   WHERE 'GB' = ANY(j.country_codes) AND j.rule_type <> 'not_early_careers' ORDER BY j.first_seen_at DESC LIMIT 1`,
);
await db.end();
const job = rows[0];
if (!job) throw new Error("no UK early-careers job in the database; run a crawl first");

const enrichment = await enrichJob(jobs, {
  company: job.name,
  title: job.title,
  locations: job.locations_raw,
  descriptionMd: job.description_md,
});
console.log(`jobs (${jobs.model}) on "${job.title}" at ${job.name}:`, JSON.stringify(enrichment));

const text = await pdfText(
  new Uint8Array(readFileSync(new URL("../test/fixtures/cv-example.pdf", import.meta.url))),
);
const profile = await parseCv(cv, redactCv(text).text, "smoke-test");
console.log(
  `cv (${cv.model}):`,
  JSON.stringify({
    education: profile.education.map(
      (e) => `${e.qualification} ${e.course}, ${e.institution}, ${e.startYear}`,
    ),
    experience: profile.experience.map((x) => `${x.role} at ${x.org}`),
    skills: profile.skills.map((s) => `${s.name}${s.evidence.length ? `(${s.evidence.join("+")})` : ""}`),
  }),
);
for (const c of calls)
  console.log(`${c.purpose}: ${c.inputTokens} in, ${c.outputTokens} out, ${c.latencyMs} ms, ok=${c.ok}`);
