import { type CvLlm, RERANK_BATCH, RerankResult, rerankMatches, rerankModelVersion } from "@tadpole/llm";
import { hybridScore, recencyScore, skillJaccard } from "@tadpole/matching";
import { Profile } from "@tadpole/schema";
import type { PoolClient } from "pg";

export const MAX_MATCHES = 200;
export const RERANK_TOP = 20;

/**
 * When reasons for the day's new jobs are written: the next 05:00 UTC. That is before digest_daily
 * (07:00) whether the worker's clock is UTC or London time, so the digest sees them.
 */
export function nextRerankAt(now: Date): Date {
  const at = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 5));
  if (at <= now) at.setUTCDate(at.getUTCDate() + 1);
  return at;
}

/**
 * Hard filters from spec §7.2 as one SQL predicate over a job `j` and a profile `p`, so
 * match_user (one profile, every job) and match_job (one job, every profile) agree.
 */
export const FILTERS = `
  j.status = 'open' AND j.duplicate_of IS NULL
  AND j.opportunity_type = ANY(p.wanted_types)
  AND (j.closes_at IS NULL OR j.closes_at > now())
  AND (cardinality(j.eligible_years) = 0 OR p.year_of_study = ANY(j.eligible_years)
       OR ('placement_year' = ANY(j.eligible_years) AND p.year_of_study = 'penultimate'))
  AND (j.grad_year_min IS NULL OR p.grad_year IS NULL OR p.grad_year >= j.grad_year_min)
  AND (j.grad_year_max IS NULL OR p.grad_year IS NULL OR p.grad_year <= j.grad_year_max)
  AND j.country_codes && p.target_countries
  AND NOT (j.right_to_work = 'required' AND j.country_codes <@ p.needs_sponsorship_in)
  AND (cardinality(p.place_ids) = 0
       OR j.place_ids && p.place_ids
       OR j.place_ids && ARRAY(SELECT lower(c) FROM unnest(p.target_countries) c)
       OR (p.remote_ok AND j.work_mode = 'remote'))
  AND NOT EXISTS (SELECT 1 FROM applications a WHERE a.user_id = p.user_id AND a.job_id = j.id)
  AND NOT EXISTS (SELECT 1 FROM match_feedback f WHERE f.user_id = p.user_id AND f.job_id = j.id AND f.signal = -1)`;

export type Candidate = {
  job_id: string;
  vector_score: number;
  skills: string[];
  first_seen_at: Date;
};

export function score(profile: Profile, c: Candidate, now = new Date()) {
  const s = {
    vector: Math.max(-1, Math.min(1, c.vector_score)),
    skill: skillJaccard(
      profile.skills.map((x) => x.name),
      c.skills,
    ),
    recency: recencyScore(c.first_seen_at, now),
  };
  return { ...s, hybrid: hybridScore(s) };
}

/** Never sees a name: built from Profile fields, which have none, and embedded on this server. */
export function profileText(p: Profile): string {
  return [
    ...p.education.map((e) => `${e.qualification} ${e.course}`),
    ...p.experience.map((x) => `${x.role} at ${x.org}. ${x.bullets.join(" ")}`),
    ...p.projects.map((x) => `${x.name}. ${x.bullets.join(" ")}`),
    `Skills: ${p.skills.map((s) => s.name).join(", ")}`,
    `Looking for: ${p.preferences.opportunityTypes.join(", ").replaceAll("_", " ")}`,
  ].join("\n");
}

/** Upserts derived match rows. A changed profile clears its old LLM results (spec §3.3). */
export async function upsertMatches(
  pg: PoolClient,
  userId: string,
  profileHash: string,
  rows: { jobId: string; vector: number; skill: number; recency: number; hybrid: number }[],
) {
  if (rows.length === 0) return;
  await pg.query(
    `INSERT INTO matches (user_id, job_id, vector_score, skill_score, recency_score, hybrid_score, profile_hash)
     SELECT $1, r.job_id, r.v, r.s, r.r, r.h, $2
     FROM unnest($3::text[], $4::real[], $5::real[], $6::real[], $7::real[]) AS r(job_id, v, s, r, h)
     ON CONFLICT (user_id, job_id) DO UPDATE SET
       vector_score = EXCLUDED.vector_score, skill_score = EXCLUDED.skill_score,
       recency_score = EXCLUDED.recency_score, hybrid_score = EXCLUDED.hybrid_score,
       llm_score = CASE WHEN matches.profile_hash = EXCLUDED.profile_hash THEN matches.llm_score END,
       reasons = CASE WHEN matches.profile_hash = EXCLUDED.profile_hash THEN matches.reasons END,
       model_version = CASE WHEN matches.profile_hash = EXCLUDED.profile_hash THEN matches.model_version END,
       profile_hash = EXCLUDED.profile_hash`,
    [
      userId,
      profileHash,
      rows.map((r) => r.jobId),
      rows.map((r) => r.vector),
      rows.map((r) => r.skill),
      rows.map((r) => r.recency),
      rows.map((r) => r.hybrid),
    ],
  );
}

/**
 * Adds LLM scores and reasons to the user's top matches that don't have them yet, one row at
 * a time so the matches page can show reasons as they arrive. Cached per profile and posting.
 */
export async function rerankTop(
  withPg: <T>(fn: (pg: PoolClient) => Promise<T>) => Promise<T>,
  llm: CvLlm,
  userId: string,
  log: (msg: string) => void,
) {
  const modelVersion = rerankModelVersion(llm);
  const todo = await withPg(async (pg) => {
    const { rows } = await pg.query(
      `WITH top AS (
         SELECT job_id, llm_score FROM matches WHERE user_id = $1 ORDER BY hybrid_score DESC LIMIT $2)
       SELECT t.job_id, j.title, j.summary, j.description_md, j.locations_raw, j.opportunity_type, j.eligible_years, j.skills,
              j.content_hash, c.name AS company, p.profile, p.profile_hash, rc.result AS cached
       FROM top t JOIN jobs j ON j.id = t.job_id JOIN companies c ON c.id = j.company_id
       JOIN profiles p ON p.user_id = $1
       LEFT JOIN rerank_cache rc ON rc.user_id = $1 AND rc.profile_hash = p.profile_hash
         AND rc.content_hash = j.content_hash AND rc.model_version = $3
       WHERE t.llm_score IS NULL`,
      [userId, RERANK_TOP, modelVersion],
    );
    return rows;
  });

  const save = (row: (typeof todo)[number], result: RerankResult, fresh: boolean) =>
    withPg(async (pg) => {
      if (fresh) {
        await pg.query(
          `INSERT INTO rerank_cache (user_id, profile_hash, content_hash, model_version, result)
           VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING`,
          [userId, row.profile_hash, row.content_hash, modelVersion, JSON.stringify(result)],
        );
      }
      await pg.query(
        `UPDATE matches SET llm_score = $4, reasons = $5, model_version = $6
         WHERE user_id = $1 AND job_id = $2 AND profile_hash = $3`,
        [
          userId,
          row.job_id,
          row.profile_hash,
          result.score,
          JSON.stringify({
            matched: result.matched,
            gaps: result.gaps,
            why: result.why,
            evidence: result.evidence,
          }),
          modelVersion,
        ],
      );
    });

  const fresh: typeof todo = [];
  for (const row of todo) {
    const cached = row.cached ? RerankResult.safeParse(row.cached) : undefined;
    if (cached?.success) await save(row, cached.data, false);
    else fresh.push(row);
  }
  for (let i = 0; i < fresh.length; i += RERANK_BATCH) {
    const batch = fresh.slice(i, i + RERANK_BATCH);
    let results: Map<string, RerankResult>;
    try {
      results = await rerankMatches(
        llm,
        Profile.parse(batch[0]?.profile),
        batch.map((row) => ({
          id: row.job_id,
          company: row.company,
          title: row.title,
          opportunityType: row.opportunity_type,
          locations: row.locations_raw,
          eligibleYears: row.eligible_years,
          skills: row.skills,
          summary: row.summary,
          descriptionMd: row.description_md,
        })),
        userId,
      );
    } catch (err) {
      log(`rerank ${batch.map((r) => r.job_id).join(",")} failed: ${(err as Error).message}`);
      continue;
    }
    for (const row of batch) {
      const result = results.get(row.job_id);
      if (result) await save(row, result, true);
      else log(`rerank ${row.job_id}: model returned no result`);
    }
  }
}
