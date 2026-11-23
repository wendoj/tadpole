import type { Handler } from "../defineTask.ts";
import type { SendEmail } from "../email.ts";
import { footer, MIN_ALERT_SCORE, type Role, roleLines, sendOnce } from "../notify.ts";

/**
 * Saved or well-matched roles closing within 7 days, and again within 1 day, for users with alerts on.
 * Roles the user said they applied to are skipped.
 */
export const alertsDeadlines =
  (deps: { sendEmail: SendEmail }): Handler<"alerts_deadlines"> =>
  async (_payload, helpers) => {
    const { rows } = await helpers.withPgClient((pg) =>
      pg.query(
        `SELECT u.id AS user_id, u.email, j.id AS job_id, j.title, c.name AS company, j.closes_at,
                j.closes_at <= now() + interval '1 day' AS last_day
         FROM profiles p
         JOIN "user" u ON u.id = p.user_id
         JOIN jobs j ON j.status = 'open' AND j.closes_at > now() AND j.closes_at <= now() + interval '7 days'
         JOIN companies c ON c.id = j.company_id
         WHERE p.alerts_enabled AND NOT u.is_anonymous
           AND (EXISTS (SELECT 1 FROM saved_jobs s WHERE s.user_id = u.id AND s.job_id = j.id)
                OR EXISTS (SELECT 1 FROM matches m WHERE m.user_id = u.id AND m.job_id = j.id AND m.llm_score >= $1))
           AND NOT EXISTS (SELECT 1 FROM applications a WHERE a.user_id = u.id AND a.job_id = j.id)
           AND NOT EXISTS (SELECT 1 FROM apply_clicks k WHERE k.user_id = u.id AND k.job_id = j.id AND k.prompt_state = 'yes')
         ORDER BY u.id, j.closes_at`,
        [MIN_ALERT_SCORE],
      ),
    );
    type Recipient = { email: string; roles: (Role & { lastDay: boolean })[] };
    const byUser = new Map<string, Recipient>();
    for (const r of rows) {
      const u: Recipient = byUser.get(r.user_id) ?? { email: r.email, roles: [] };
      u.roles.push({
        jobId: r.job_id,
        title: r.title,
        company: r.company,
        closesAt: r.closes_at,
        lastDay: r.last_day,
      });
      byUser.set(r.user_id, u);
    }
    let sent = 0;
    for (const [userId, { email, roles }] of byUser) {
      const kindOf = (r: { lastDay: boolean }): "deadline_1d" | "deadline_7d" =>
        r.lastDay ? "deadline_1d" : "deadline_7d";
      const claimed = await sendOnce(
        helpers,
        deps.sendEmail,
        userId,
        roles.map((r) => ({ kind: kindOf(r), dedupKey: `${kindOf(r)}:${r.jobId}`, jobId: r.jobId })),
        (ids) => {
          const listed = roles.filter((r) => ids.includes(r.jobId));
          const urgent = listed.some((r) => r.lastDay);
          return {
            to: email,
            subject:
              listed.length === 1
                ? `${listed[0]?.title} at ${listed[0]?.company} closes ${urgent ? "tomorrow" : "this week"}`
                : `${listed.length} of your roles close ${urgent ? "soon" : "this week"}`,
            text: `These roles close soon:\n\n${roleLines(listed)}${footer()}`,
          };
        },
      );
      if (claimed.length > 0) sent++;
    }
    helpers.logger.info(`alerts_deadlines: ${sent} emails`);
  };
