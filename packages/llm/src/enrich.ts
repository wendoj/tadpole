import { JobEnrichment } from "@tadpole/schema";
import type { JobsLlm } from "./client.ts";
import { loadPrompt, modelVersion, PROMPTS } from "./prompts.ts";

export type PostingForEnrichment = {
  company: string;
  title: string;
  locations: string[];
  descriptionMd: string;
};

const MAX_DESCRIPTION_CHARS = 12_000;
// 120 words is about 800 characters; the cap stops a runaway answer reaching every rerank prompt.
const MAX_SUMMARY_CHARS = 1_200;

export const enrichJobModelVersion = (llm: JobsLlm) => modelVersion(PROMPTS.enrichJob, llm.model);

/** Takes only a JobsLlm: public posting text, never user data. */
export async function enrichJob(llm: JobsLlm, posting: PostingForEnrichment): Promise<JobEnrichment> {
  const text = [
    `Company: ${posting.company}`,
    `Title: ${posting.title}`,
    `Locations: ${posting.locations.join("; ") || "not stated"}`,
    "",
    posting.descriptionMd.slice(0, MAX_DESCRIPTION_CHARS),
  ].join("\n");
  const enrichment = await llm.generateObject({
    schema: JobEnrichment,
    schemaName: "job_enrichment",
    system: "You extract facts from job postings. Reply with JSON only.",
    prompt: loadPrompt(PROMPTS.enrichJob).replace("{{posting}}", text),
    feature: "job_enrich",
    promptVersion: `${PROMPTS.enrichJob.name}@v${PROMPTS.enrichJob.version}`,
  });
  return {
    ...enrichment,
    skills: [...new Set(enrichment.skills.map((s) => s.trim().toLowerCase()))].slice(0, 30),
    summary: enrichment.summary.trim().slice(0, MAX_SUMMARY_CHARS),
  };
}
