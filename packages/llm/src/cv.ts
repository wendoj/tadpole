import { Profile } from "@tadpole/schema";
import { z } from "zod";
import type { CvLlm } from "./client.ts";
import { loadPrompt, modelVersion, PROMPTS } from "./prompts.ts";

export const CvExtraction = Profile.omit({ preferences: true });
export type CvExtraction = z.infer<typeof CvExtraction>;

const MAX_CV_CHARS = 20_000;

/** Takes redacted CV text only (see redactCv), and only the cv client. */
export async function parseCv(llm: CvLlm, redactedText: string, userId: string): Promise<CvExtraction> {
  const out = await llm.generateObject({
    schema: CvExtraction,
    schemaName: "cv_extraction",
    system: "You extract facts from CVs. Reply with JSON only.",
    prompt: loadPrompt(PROMPTS.parseCv).replace("{{cv}}", redactedText.slice(0, MAX_CV_CHARS)),
    feature: "profile_build",
    promptVersion: `${PROMPTS.parseCv.name}@v${PROMPTS.parseCv.version}`,
    userId,
  });
  return keepKnownEvidence(out);
}

/** Drops evidence ids that point at nothing, so every reason can be traced to a real CV item. */
export function keepKnownEvidence<
  T extends Pick<CvExtraction, "education" | "experience" | "projects" | "skills">,
>(p: T): T {
  const ids = new Set([...p.education, ...p.experience, ...p.projects].map((i) => i.id));
  return { ...p, skills: p.skills.map((s) => ({ ...s, evidence: s.evidence.filter((id) => ids.has(id)) })) };
}

export const RerankResult = z.object({
  score: z.number().int().min(0).max(100),
  matched: z.array(z.string()).max(6),
  gaps: z.array(z.string()).max(5),
  why: z.string().max(400),
  evidence: z.array(z.string()).max(10),
});
export type RerankResult = z.infer<typeof RerankResult>;

export const rerankModelVersion = (llm: CvLlm) => modelVersion(PROMPTS.rerankMatch, llm.model);

export type PostingForRerank = {
  id: string;
  company: string;
  title: string;
  opportunityType: string;
  locations: string[];
  eligibleYears: string[];
  skills: string[];
  /** From enrichment. Falls back to the start of the posting for jobs enriched before summaries. */
  summary: string | null;
  descriptionMd: string;
};
/** Postings per call. The profile and instructions are sent once per batch instead of once per posting. */
export const RERANK_BATCH = 5;
const RerankBatch = z.object({
  results: z.array(RerankResult.extend({ job: z.string() })).max(RERANK_BATCH),
});
/**
 * Scores up to RERANK_BATCH postings against one profile in a single call, keyed by posting id.
 * A posting the model skipped is missing from the map, so the caller can retry it later.
 * The profile sent here has no name or contact details: Profile has no fields for them.
 */
export async function rerankMatches(
  llm: CvLlm,
  profile: Profile,
  postings: PostingForRerank[],
  userId: string,
): Promise<Map<string, RerankResult>> {
  if (postings.length === 0 || postings.length > RERANK_BATCH) {
    throw new Error(`rerankMatches takes 1 to ${RERANK_BATCH} postings, got ${postings.length}`);
  }
  const { preferences, ...facts } = profile;
  const student = JSON.stringify({
    ...facts,
    wants: preferences.opportunityTypes,
    locations: preferences.locations,
  });
  const labels = postings.map((_, i) => `j${i + 1}`);
  const jobs = postings
    .map((posting, i) =>
      [
        `Posting ${labels[i]}:`,
        `${posting.title} at ${posting.company} (${posting.opportunityType})`,
        `Locations: ${posting.locations.join("; ") || "not stated"}`,
        `Eligible years: ${posting.eligibleYears.join(", ") || "not stated"}`,
        `Skills asked for: ${posting.skills.join(", ") || "not stated"}`,
        "",
        posting.summary ?? posting.descriptionMd.slice(0, 6_000),
      ].join("\n"),
    )
    .join("\n\n");
  const out = await llm.generateObject({
    schema: RerankBatch,
    schemaName: "rerank_results",
    system: "You assess job fit for students. Reply with JSON only.",
    prompt: loadPrompt(PROMPTS.rerankMatch)
      .replace("{{profile}}", () => student)
      .replace("{{postings}}", () => jobs),
    feature: "rerank",
    promptVersion: `${PROMPTS.rerankMatch.name}@v${PROMPTS.rerankMatch.version}`,
    userId,
  });
  const ids = new Set([...profile.education, ...profile.experience, ...profile.projects].map((i) => i.id));
  const results = new Map<string, RerankResult>();
  for (const { job, ...r } of out.results) {
    const posting = postings[labels.indexOf(job)];
    if (posting && !results.has(posting.id)) {
      results.set(posting.id, { ...r, evidence: r.evidence.filter((id) => ids.has(id)) });
    }
  }
  return results;
}
