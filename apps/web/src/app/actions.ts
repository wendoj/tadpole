"use server";
import { defaultOpportunityTypes } from "@tadpole/matching";
import { Profile, profileHash, YEARS_OF_STUDY } from "@tadpole/schema";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { TRACK_STATUSES, type TrackStatus } from "@/lib/kinds";
import { GB_WORK_STATUSES, UK_PLACES } from "@/lib/places";
import { getDb } from "@/lib/server";

const pg = () => getDb().$client;
const enqueue = (task: string, payload: Record<string, string>, key: string) =>
  pg().query(`SELECT graphile_worker.add_job($1, $2::json, job_key => $3)`, [
    task,
    JSON.stringify(payload),
    key,
  ]);

const ConfirmForm = z.object({
  yearOfStudy: z.enum(YEARS_OF_STUDY),
  gradYear: z.coerce.number().int().min(2020).max(2035),
  gbStatus: z.enum(GB_WORK_STATUSES.map((s) => s.value) as [string, ...string[]]),
  places: z.array(z.enum(UK_PLACES.map((p) => p.id) as [string, ...string[]])),
  remoteOk: z.boolean(),
});

export type ConfirmState = { error?: string };

/** M2 spec §2.3: the four fields that filter matches. Everything else can be edited later. */
export async function confirmProfile(_prev: ConfirmState, form: FormData): Promise<ConfirmState> {
  const user = await currentUser();
  if (!user) redirect("/start");
  const parsed = ConfirmForm.safeParse({
    yearOfStudy: form.get("yearOfStudy"),
    gradYear: form.get("gradYear"),
    gbStatus: form.get("gbStatus"),
    places: form.getAll("places"),
    remoteOk: form.get("remoteOk") === "on",
  });
  if (!parsed.success) return { error: "Check each answer, then try again." };
  const f = parsed.data;

  const { rows } = await pg().query("SELECT profile FROM profiles WHERE user_id = $1", [user.id]);
  if (!rows[0]) redirect("/start");
  const current = Profile.parse(rows[0].profile);
  const wanted = defaultOpportunityTypes(f.yearOfStudy);
  const profile: Profile = {
    ...current,
    yearOfStudy: f.yearOfStudy,
    gradYear: f.gradYear,
    preferences: {
      ...current.preferences,
      opportunityTypes: wanted as Profile["preferences"]["opportunityTypes"],
      locations: f.places.map((id) => UK_PLACES.find((p) => p.id === id)?.label ?? id),
      remoteOk: f.remoteOk,
      workAuth: [{ country: "GB", status: f.gbStatus as "citizen_or_settled" }],
    },
  };
  await pg().query(
    `UPDATE profiles SET profile = $2, profile_hash = $3, year_of_study = $4, grad_year = $5, wanted_types = $6,
       place_ids = $7, remote_ok = $8, needs_sponsorship_in = $9, confirmed_at = now(), embedding = NULL,
       embedding_model = NULL, updated_at = now()
     WHERE user_id = $1`,
    [
      user.id,
      JSON.stringify(profile),
      profileHash(profile),
      f.yearOfStudy,
      f.gradYear,
      wanted,
      f.places,
      f.remoteOk,
      f.gbStatus === "needs_sponsorship" ? ["GB"] : [],
    ],
  );
  await enqueue("match_user", { userId: user.id }, `match-user:${user.id}`);
  redirect("/start/first");
}

export type AccountAction = { needsAccount?: boolean; ok?: boolean };

export async function toggleSave(jobId: string, save: boolean): Promise<AccountAction> {
  const user = await currentUser();
  if (!user || user.isAnonymous) return { needsAccount: true };
  if (save) {
    await pg().query(`INSERT INTO saved_jobs (user_id, job_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [
      user.id,
      jobId,
    ]);
  } else {
    await pg().query(`DELETE FROM saved_jobs WHERE user_id = $1 AND job_id = $2`, [user.id, jobId]);
  }
  revalidatePath("/matches");
  return { ok: true };
}

/**
 * The student's own status for a role. Applied is a manual application record; not for me is a
 * thumbs-down, which also keeps the role out of future matching (spec §7.2).
 */
export async function setStatus(jobId: string, status: TrackStatus): Promise<AccountAction> {
  const user = await currentUser();
  if (!user || user.isAnonymous) return { needsAccount: true };
  if (!TRACK_STATUSES.includes(status)) throw new Error(`unknown status ${status}`);
  const client = await pg().connect();
  try {
    await client.query("BEGIN");
    await client.query(`DELETE FROM match_feedback WHERE user_id = $1 AND job_id = $2 AND signal = -1`, [
      user.id,
      jobId,
    ]);
    if (status !== "applied") {
      await client.query(
        `DELETE FROM applications WHERE user_id = $1 AND job_id = $2 AND mode = 'manual' AND status = 'submitted'`,
        [user.id, jobId],
      );
    }
    if (status === "applied") {
      await client.query(
        `INSERT INTO applications (id, user_id, job_id, mode, status, submitted_at)
         VALUES (gen_random_uuid()::text, $1, $2, 'manual', 'submitted', now()) ON CONFLICT DO NOTHING`,
        [user.id, jobId],
      );
    } else if (status === "not_for_me") {
      await client.query(
        `INSERT INTO match_feedback (user_id, job_id, signal) VALUES ($1, $2, -1)
         ON CONFLICT (user_id, job_id) DO UPDATE SET signal = -1`,
        [user.id, jobId],
      );
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
  revalidatePath("/matches");
  return { ok: true };
}
export async function setAlerts(on: boolean): Promise<AccountAction> {
  const user = await currentUser();
  if (!user || user.isAnonymous) return { needsAccount: true };
  await pg().query(`UPDATE profiles SET alerts_enabled = $2 WHERE user_id = $1`, [user.id, on]);
  revalidatePath("/matches");
  return { ok: true };
}

export async function answerApplied(jobId: string, answer: "yes" | "not_yet" | "dismissed"): Promise<void> {
  const user = await currentUser();
  if (!user) return;
  const client = await pg().connect();
  try {
    await client.query("BEGIN");
    const { rowCount } = await client.query(
      `UPDATE apply_clicks SET prompt_state = $3 WHERE user_id = $1 AND job_id = $2 AND prompt_state = 'pending'`,
      [user.id, jobId, answer],
    );
    if (rowCount && answer === "yes") {
      await client.query(
        `INSERT INTO applications (id, user_id, job_id, mode, status, submitted_at)
         VALUES (gen_random_uuid()::text, $1, $2, 'manual', 'submitted', now()) ON CONFLICT DO NOTHING`,
        [user.id, jobId],
      );
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
  revalidatePath("/matches");
}
