import type { Handler } from "../defineTask.ts";
import type { SendEmail } from "../email.ts";
import { appUrl, footer, MIN_ALERT_SCORE, type Role, roleLines, sendOnce } from "../notify.ts";

const MAX_LISTED = 8;

/** One email per user with alerts on, listing new reranked roles they haven't been emailed about. */
export const digestDaily =
  (deps: { sendEmail: SendEmail }): Handler<"digest_daily"> =>
  async (_payload, helpers) => {
    const { rows } = await helpers.withPgClient((pg) =>
      pg.query(
        `SELECT u.id AS user_id, u.email, m.job_id, j.title, c.name AS company, j.closes_at
         FROM profiles p
         JOIN "user" u ON u.id = p.user_id
         JOIN matches m ON m.user_id = p.user_id
         JOIN jobs j ON j.id = m.job_id
         JOIN companies c ON c.id = j.company_id
         WHERE p.alerts_enabled AND NOT u.is_anonymous
           AND m.notified_at IS NULL AND m.llm_score >= $1
           AND j.status = 'open' AND j.first_seen_at > now() - interval '7 days'
         ORDER BY u.id, m.llm_score DESC, m.hybrid_score DESC`,
        [MIN_ALERT_SCORE],
      ),
    );
    type Recipient = { email: string; roles: Role[] };
    const byUser = new Map<string, Recipient>();
    for (const r of rows) {
      const u: Recipient = byUser.get(r.user_id) ?? { email: r.email, roles: [] };
      u.roles.push({ jobId: r.job_id, title: r.title, company: r.company, closesAt: r.closes_at });
      byUser.set(r.user_id, u);
    }
    const today = new Date().toISOString().slice(0, 10);
    let sent = 0;
    for (const [userId, { email, roles }] of byUser) {
      const claimed = await sendOnce(
        helpers,
        deps.sendEmail,
        userId,
        [{ kind: "digest", dedupKey: `digest:${today}`, jobId: null }],
        () => {
          const listed = roles.slice(0, MAX_LISTED);
          const more = roles.length - listed.length;
          return {
            to: email,
            subject: roles.length === 1 ? "A new role fits your CV" : `${roles.length} new roles fit your CV`,
            text:
              `New on tadpole today:\n\n${roleLines(listed)}` +
              (more > 0 ? `\n\nAnd ${more} more: ${appUrl()}/matches` : "") +
              footer(),
          };
        },
      );
      if (claimed.length === 0) continue;
      await helpers.withPgClient((pg) =>
        pg.query(`UPDATE matches SET notified_at = now() WHERE user_id = $1 AND job_id = ANY($2)`, [
          userId,
          roles.map((r) => r.jobId),
        ]),
      );
      sent++;
    }
    helpers.logger.info(`digest_daily: ${sent} emails`);
  };
