import "server-only";
import { MatchReasons, Profile } from "@tadpole/schema";
import { getDb } from "./server";

const pg = () => getDb().$client;

export type MatchRow = {
  jobId: string;
  title: string;
  company: string;
  opportunityType: string;
  locations: string[];
  closesAt: Date | null;
  rolling: boolean;
  firstSeenAt: Date;
  llmScore: number | null;
  reasons: MatchReasons | null;
  saved: boolean;
};

export async function getMatches(userId: string): Promise<MatchRow[]> {
  const { rows } = await pg().query(
    `SELECT m.job_id, j.title, c.name AS company, j.opportunity_type, j.locations_raw, j.closes_at, j.rolling,
            j.first_seen_at, m.llm_score, m.reasons, (s.job_id IS NOT NULL) AS saved
     FROM matches m JOIN jobs j ON j.id = m.job_id JOIN companies c ON c.id = j.company_id
     LEFT JOIN saved_jobs s ON s.user_id = m.user_id AND s.job_id = m.job_id
     WHERE m.user_id = $1 AND j.status = 'open'
     ORDER BY m.llm_score DESC NULLS LAST, m.hybrid_score DESC
     LIMIT 200`,
    [userId],
  );
  return rows.map((r) => ({
    jobId: r.job_id,
    title: r.title,
    company: r.company,
    opportunityType: r.opportunity_type,
    locations: r.locations_raw,
    closesAt: r.closes_at,
    rolling: r.rolling,
    firstSeenAt: r.first_seen_at,
    llmScore: r.llm_score,
    reasons: r.reasons ? MatchReasons.parse(r.reasons) : null,
    saved: r.saved,
  }));
}

/** Reasons still to come for the top 20, so the page knows whether to keep refreshing. */
export async function pendingReasons(userId: string): Promise<number> {
  const { rows } = await pg().query(
    `SELECT count(*) FILTER (WHERE llm_score IS NULL)::int AS n FROM (
       SELECT llm_score FROM matches WHERE user_id = $1 ORDER BY hybrid_score DESC LIMIT 20) t`,
    [userId],
  );
  return rows[0]?.n ?? 0;
}

export type ProfileState = {
  profile: Profile;
  confirmed: boolean;
  cvStatus: string;
  cvId: string | null;
  placeIds: string[];
  remoteOk: boolean;
  needsSponsorship: boolean;
  alerts: boolean;
};

export async function getProfile(userId: string): Promise<ProfileState | null> {
  const { rows } = await pg().query(
    `SELECT p.profile, p.confirmed_at, p.place_ids, p.remote_ok, p.needs_sponsorship_in, p.alerts_enabled,
            c.status AS cv_status, c.id AS cv_id
     FROM profiles p LEFT JOIN cv_files c ON c.id = p.source_cv_id WHERE p.user_id = $1`,
    [userId],
  );
  const r = rows[0];
  if (!r) return null;
  return {
    profile: Profile.parse(r.profile),
    confirmed: r.confirmed_at !== null,
    cvStatus: r.cv_status ?? "parsed",
    cvId: r.cv_id,
    placeIds: r.place_ids,
    remoteOk: r.remote_ok,
    needsSponsorship: r.needs_sponsorship_in.includes("GB"),
    alerts: r.alerts_enabled,
  };
}

export async function getCvStatus(userId: string, cvId: string) {
  const { rows } = await pg().query(
    `SELECT c.status, (p.source_cv_id = c.id) AS has_profile, p.confirmed_at IS NOT NULL AS confirmed
     FROM cv_files c LEFT JOIN profiles p ON p.user_id = c.user_id
     WHERE c.id = $1 AND c.user_id = $2`,
    [cvId, userId],
  );
  const r = rows[0];
  if (!r) return null;
  return {
    status: r.status as string,
    profileReady: Boolean(r.has_profile),
    confirmed: Boolean(r.confirmed),
  };
}

/** Header clock chip: the student's own next deadline, saved roles first. */
export async function nextDeadline(userId: string) {
  const { rows } = await pg().query(
    `SELECT j.title, c.name AS company, j.closes_at
     FROM matches m JOIN jobs j ON j.id = m.job_id JOIN companies c ON c.id = j.company_id
     LEFT JOIN saved_jobs s ON s.user_id = m.user_id AND s.job_id = m.job_id
     WHERE m.user_id = $1 AND j.status = 'open' AND j.closes_at > now()
     ORDER BY (s.job_id IS NULL), j.closes_at LIMIT 1`,
    [userId],
  );
  const r = rows[0];
  return r ? { title: r.title as string, company: r.company as string, closesAt: r.closes_at as Date } : null;
}

/** Landing clock chip: the soonest real UK deadline crawled (M2 spec §5.1). Never invented. */
export async function nextUkDeadline() {
  const { rows } = await pg().query(
    `SELECT j.title, c.name AS company, j.closes_at FROM jobs j JOIN companies c ON c.id = j.company_id
     WHERE j.status = 'open' AND j.duplicate_of IS NULL AND j.closes_at > now() AND 'GB' = ANY(j.country_codes)
       AND j.opportunity_type <> 'not_early_careers'
     ORDER BY j.closes_at LIMIT 1`,
  );
  const r = rows[0];
  return r ? { title: r.title as string, company: r.company as string, closesAt: r.closes_at as Date } : null;
}

/** Live employers per sector, so coverage copy never claims more than is crawled. */
export async function coverage(): Promise<Record<string, number>> {
  const { rows } = await pg().query(
    `SELECT s AS sector, count(DISTINCT c.id)::int AS n FROM companies c, unnest(c.sectors) s
     WHERE c.enabled AND c.last_status IN ('ok', 'not_modified') GROUP BY 1`,
  );
  const out: Record<string, number> = { tech: 0, quant: 0, finance: 0, consulting: 0, other: 0 };
  for (const r of rows) {
    const key = r.sector === "fintech" ? "finance" : r.sector === "ai" ? "tech" : r.sector;
    out[key] = (out[key] ?? 0) + r.n;
  }
  return out;
}

/** M2 spec §2.6: ask once, on the next visit, about one role the student clicked through to. */
export async function appliedPrompt(userId: string, sessionStartedAt: Date) {
  const { rows } = await pg().query(
    `SELECT a.job_id, j.title, c.name AS company FROM apply_clicks a
     JOIN jobs j ON j.id = a.job_id JOIN companies c ON c.id = j.company_id
     WHERE a.user_id = $1 AND a.prompt_state = 'pending'
       AND (a.clicked_at < now() - interval '6 hours' OR a.clicked_at < $2)
     ORDER BY a.clicked_at DESC LIMIT 1`,
    [userId, sessionStartedAt],
  );
  const r = rows[0];
  return r ? { jobId: r.job_id as string, title: r.title as string, company: r.company as string } : null;
}
