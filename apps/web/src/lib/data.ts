import "server-only";
import { MatchReasons, Profile } from "@tadpole/schema";
import type { TrackStatus } from "./kinds";
import { getDb } from "./server";

const pg = () => getDb().$client;

export type MatchRow = {
  jobId: string;
  title: string;
  companyId: string;
  company: string;
  hasLogo: boolean;
  opportunityType: string;
  locations: string[];
  closesAt: Date | null;
  rolling: boolean;
  postedAt: Date | null;
  firstSeenAt: Date;
  llmScore: number | null;
  reasons: MatchReasons | null;
  saved: boolean;
  status: TrackStatus;
};

/**
 * Every role on the student's board: current matches, plus roles they applied to or turned down,
 * which matching stops returning (spec §7.2 filters) but the student still wants to see.
 */
export async function getMatches(userId: string): Promise<MatchRow[]> {
  const { rows } = await pg().query(
    `WITH mine AS (
       SELECT job_id FROM matches WHERE user_id = $1
       UNION SELECT job_id FROM applications WHERE user_id = $1
       UNION SELECT job_id FROM match_feedback WHERE user_id = $1 AND signal = -1)
     SELECT j.id AS job_id, j.title, c.id AS company_id, c.name AS company, c.domain IS NOT NULL AS has_logo,
            j.opportunity_type, j.locations_raw, j.closes_at, j.rolling, j.posted_at, j.first_seen_at,
            m.llm_score, m.reasons, (s.job_id IS NOT NULL) AS saved,
            CASE WHEN a.job_id IS NOT NULL THEN 'applied' WHEN f.job_id IS NOT NULL THEN 'not_for_me'
                 ELSE 'not_applied' END AS status
     FROM mine JOIN jobs j ON j.id = mine.job_id JOIN companies c ON c.id = j.company_id
     LEFT JOIN matches m ON m.user_id = $1 AND m.job_id = j.id
     LEFT JOIN saved_jobs s ON s.user_id = $1 AND s.job_id = j.id
     LEFT JOIN applications a ON a.user_id = $1 AND a.job_id = j.id
     LEFT JOIN match_feedback f ON f.user_id = $1 AND f.job_id = j.id AND f.signal = -1
     WHERE j.status = 'open' OR a.job_id IS NOT NULL
     ORDER BY m.llm_score DESC NULLS LAST, m.hybrid_score DESC NULLS LAST, j.first_seen_at DESC
     LIMIT 300`,
    [userId],
  );
  return rows.map((r) => ({
    jobId: r.job_id,
    title: r.title,
    companyId: r.company_id,
    company: r.company,
    hasLogo: r.has_logo,
    opportunityType: r.opportunity_type,
    locations: r.locations_raw,
    closesAt: r.closes_at,
    rolling: r.rolling,
    postedAt: r.posted_at,
    firstSeenAt: r.first_seen_at,
    llmScore: r.llm_score,
    reasons: r.reasons ? MatchReasons.parse(r.reasons) : null,
    saved: r.saved,
    status: r.status,
  }));
}

/**
 * Reasons still to come for the top 20 just after the profile changed, so the page knows whether to
 * keep refreshing. Reasons for jobs found later wait for the daily rerank_user, so they don't count.
 */
export async function pendingReasons(userId: string): Promise<number> {
  const { rows } = await pg().query(
    `SELECT count(*) FILTER (WHERE llm_score IS NULL)::int AS n FROM (
       SELECT llm_score FROM matches WHERE user_id = $1 ORDER BY hybrid_score DESC LIMIT 20) t
     WHERE EXISTS (SELECT 1 FROM profiles WHERE user_id = $1 AND updated_at > now() - interval '10 minutes')`,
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
