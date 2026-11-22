import "server-only";
import { getDb } from "./server";

export type BoardRow = {
  id: string;
  title: string;
  company: string;
  opportunityType: string;
  locations: string[];
  closesAt: Date | null;
  rolling: boolean;
  firstSeenAt: Date;
};

export type OpenBoard = {
  total: number;
  employers: number;
  byType: Record<string, number>;
  latest: BoardRow[];
  /** Employers with the most open roles, most first. Names only: no logos, no implied endorsement. */
  topEmployers: { name: string; open: number; ats: string }[];
  /** When the last crawl finished. Null when none has. */
  updatedAt: Date | null;
  /** Roles with a known closing date, soonest first. */
  closingSoon: BoardRow[];
};

const OPEN_UK_EARLY_CAREERS = `j.status = 'open' AND 'GB' = ANY(j.country_codes) AND j.duplicate_of IS NULL
  AND j.opportunity_type IS NOT NULL AND j.opportunity_type <> 'not_early_careers'`;

/**
 * Public jobs data for the landing page: real UK early-careers roles open now. Every number on the
 * page comes from here, never from copy (PRODUCT.md, the no-invention rule). Null when the database
 * is unreachable, so the page still renders at build time.
 */
export async function getOpenBoard(limit = 40): Promise<OpenBoard | null> {
  try {
    const pg = getDb().$client;
    const rowSql = `SELECT j.id, j.title, c.name AS company, j.opportunity_type, j.locations_raw, j.closes_at,
                j.rolling, j.first_seen_at
         FROM jobs j JOIN companies c ON c.id = j.company_id
         WHERE ${OPEN_UK_EARLY_CAREERS}`;
    const [counts, latest, top, closing, run] = await Promise.all([
      pg.query(
        `SELECT j.opportunity_type, count(*)::int AS n, count(DISTINCT j.company_id)::int AS employers
         FROM jobs j WHERE ${OPEN_UK_EARLY_CAREERS} GROUP BY ROLLUP (j.opportunity_type)`,
      ),
      pg.query(`${rowSql} ORDER BY j.first_seen_at DESC LIMIT $1`, [limit]),
      pg.query(
        `SELECT c.name, min(c.ats_type) AS ats, count(*)::int AS open FROM jobs j JOIN companies c ON c.id = j.company_id
         WHERE ${OPEN_UK_EARLY_CAREERS} GROUP BY c.name ORDER BY open DESC, c.name LIMIT 12`,
      ),
      pg.query(`${rowSql} AND j.closes_at > now() ORDER BY j.closes_at LIMIT 4`),
      pg.query(`SELECT max(finished_at) AS at FROM crawl_runs`),
    ]);
    const toRow = (r: Record<string, unknown>): BoardRow => ({
      id: r.id as string,
      title: r.title as string,
      company: r.company as string,
      opportunityType: r.opportunity_type as string,
      locations: r.locations_raw as string[],
      closesAt: r.closes_at as Date | null,
      rolling: r.rolling as boolean,
      firstSeenAt: r.first_seen_at as Date,
    });
    const byType: Record<string, number> = {};
    let total = 0;
    let employers = 0;
    for (const r of counts.rows) {
      if (r.opportunity_type === null) {
        total = r.n;
        employers = r.employers;
      } else byType[r.opportunity_type] = r.n;
    }
    if (total === 0) return null;
    return {
      total,
      employers,
      byType,
      latest: latest.rows.map(toRow),
      topEmployers: top.rows.map((r) => ({ name: r.name, open: r.open, ats: r.ats })),
      updatedAt: run.rows[0]?.at ?? null,
      closingSoon: closing.rows.map(toRow),
    };
  } catch {
    return null;
  }
}
