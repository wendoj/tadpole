import { createHash } from "node:crypto";
import { type CvLlm, parseCv, redactCv } from "@tadpole/llm";
import { defaultOpportunityTypes, deriveStudy } from "@tadpole/matching";
import { Profile } from "@tadpole/schema";
import type { BlobStore } from "@tadpole/storage";
import { extractText, getDocumentProxy } from "unpdf";
import type { Handler } from "../defineTask.ts";

const MIN_TEXT_CHARS = 200;
const SCHOOL_QUALIFICATION =
  /\b(a[- ]?levels?|gcses?|ib\b|international baccalaureate|btec|highers|sixth form)\b/i;

export async function pdfText(bytes: Uint8Array): Promise<string> {
  const pdf = await getDocumentProxy(bytes);
  const { text } = await extractText(pdf, { mergePages: true });
  return text;
}

/** Keys sorted at every level, so the same profile always hashes the same. */
export function stableStringify(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(",")}]`;
  if (v && typeof v === "object") {
    return `{${Object.keys(v)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stableStringify((v as Record<string, unknown>)[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(v);
}

export const profileHash = (p: Profile) => createHash("sha256").update(stableStringify(p)).digest("hex");

/** M2 spec §2.2: PDF text → redacted → cv LLM → an unconfirmed profile for the confirm-four step. */
export const profileBuild =
  (deps: { cvLlm: CvLlm; blobs: BlobStore }): Handler<"profile_build"> =>
  async ({ userId, cvId }, helpers) => {
    const cv = await helpers.withPgClient(async (pg) => {
      const { rows } = await pg.query(
        `SELECT c.blob_key, c.sectors, u.name, u.is_anonymous FROM cv_files c JOIN "user" u ON u.id = c.user_id
         WHERE c.id = $1 AND c.user_id = $2`,
        [cvId, userId],
      );
      return rows[0];
    });
    if (!cv) {
      helpers.logger.info(`profile_build ${cvId}: cv no longer exists`);
      return;
    }
    const setStatus = (status: string, textKey: string | null = null) =>
      helpers.withPgClient((pg) =>
        pg.query(
          "UPDATE cv_files SET status = $2, text_blob_key = COALESCE($3, text_blob_key) WHERE id = $1",
          [cvId, status, textKey],
        ),
      );

    const bytes = await deps.blobs.get(cv.blob_key);
    if (!bytes) {
      await setStatus("failed");
      return;
    }
    let text: string;
    try {
      text = await pdfText(bytes);
    } catch {
      await setStatus("failed");
      return;
    }
    if (text.replace(/\s/g, "").length < MIN_TEXT_CHARS) {
      await setStatus("needs_ocr");
      return;
    }
    const textKey = `cv-text/${userId}/${cvId}.txt`;
    await deps.blobs.put(textKey, text, "text/plain; charset=utf-8");

    const redacted = redactCv(text, { fullName: cv.is_anonymous ? undefined : cv.name });
    const extracted = await parseCv(deps.cvLlm, redacted.text, userId);

    const degree = extracted.education.find((e) => !SCHOOL_QUALIFICATION.test(e.qualification));
    const { yearOfStudy, gradYear } = deriveStudy(degree);
    const profile = Profile.parse({
      ...extracted,
      yearOfStudy,
      gradYear,
      preferences: {
        opportunityTypes: defaultOpportunityTypes(yearOfStudy),
        targetCountries: ["GB"],
        locations: [],
        remoteOk: true,
        sectors: cv.sectors,
        workAuth: [],
        coopTermLengths: [],
        minSalary: null,
      },
    });

    await helpers.withPgClient(async (pg) => {
      await pg.query("BEGIN");
      try {
        await pg.query(
          `INSERT INTO profiles (user_id, profile, profile_hash, confirmed_at, source_cv_id, year_of_study, grad_year,
             target_countries, wanted_types, sectors, embedding, embedding_model)
           VALUES ($1, $2, $3, NULL, $4, $5, $6, '{GB}', $7, $8, NULL, NULL)
           ON CONFLICT (user_id) DO UPDATE SET profile = EXCLUDED.profile, profile_hash = EXCLUDED.profile_hash,
             confirmed_at = NULL, source_cv_id = EXCLUDED.source_cv_id, year_of_study = EXCLUDED.year_of_study,
             grad_year = EXCLUDED.grad_year, target_countries = EXCLUDED.target_countries,
             wanted_types = EXCLUDED.wanted_types, sectors = EXCLUDED.sectors, embedding = NULL,
             embedding_model = NULL, updated_at = now()`,
          [
            userId,
            JSON.stringify(profile),
            profileHash(profile),
            cvId,
            yearOfStudy,
            gradYear,
            profile.preferences.opportunityTypes,
            cv.sectors,
          ],
        );
        await pg.query("UPDATE cv_files SET status = 'parsed', text_blob_key = $2 WHERE id = $1", [
          cvId,
          textKey,
        ]);
        await pg.query("COMMIT");
      } catch (err) {
        await pg.query("ROLLBACK");
        throw err;
      }
    });
    helpers.logger.info(
      `profile_build ${cvId}: parsed (redacted ${Object.values(redacted.counts).reduce((a, b) => a + b, 0)} identifiers)`,
    );
  };
