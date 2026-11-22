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
    const [counts, latest] = await Promise.all([
      pg.query(
        `SELECT j.opportunity_type, count(*)::int AS n, count(DISTINCT j.company_id)::int AS employers
         FROM jobs j WHERE ${OPEN_UK_EARLY_CAREERS} GROUP BY ROLLUP (j.opportunity_type)`,
      ),
      pg.query(
        `SELECT j.id, j.title, c.name AS company, j.opportunity_type, j.locations_raw, j.closes_at, j.rolling,
                j.first_seen_at
         FROM jobs j JOIN companies c ON c.id = j.company_id
         WHERE ${OPEN_UK_EARLY_CAREERS}
         ORDER BY j.first_seen_at DESC LIMIT $1`,
        [limit],
      ),
    ]);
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
      latest: latest.rows.map((r) => ({
        id: r.id,
        title: r.title,
        company: r.company,
        opportunityType: r.opportunity_type,
        locations: r.locations_raw,
        closesAt: r.closes_at,
        rolling: r.rolling,
        firstSeenAt: r.first_seen_at,
      })),
    };
  } catch {
    return null;
  }
}
