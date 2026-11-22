import { readFileSync } from "node:fs";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { CvExtraction, CvLlm } from "@tadpole/llm";
import { FsBlobStore } from "@tadpole/storage";
import { runOnce } from "graphile-worker";
import type pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Embedder } from "../src/embed.ts";
import { createTaskList } from "../src/tasks.ts";
import { connectionString, freshDatabase } from "./db.ts";

const extraction: CvExtraction = {
  education: [
    {
      id: "e1",
      institution: "University of Leeds",
      course: "Computer Science",
      qualification: "BSc",
      startYear: 2025,
      expectedEnd: null,
      courseLengthYears: 3,
      hasPlacementYear: true,
      coopProgram: false,
      predictedOrAchieved: "2:1",
    },
    {
      id: "e2",
      institution: "Sixth form",
      course: "Maths",
      qualification: "A-levels",
      startYear: 2023,
      expectedEnd: "2025-06",
      courseLengthYears: 2,
      hasPlacementYear: false,
      coopProgram: false,
      predictedOrAchieved: "A*AA",
    },
  ],
  yearOfStudy: null,
  gradYear: null,
  skills: [{ name: "python", evidence: ["x1", "x404"] }],
  experience: [
    {
      id: "x1",
      org: "Example Fintech",
      role: "SWE Intern",
      start: "2025-06",
      end: "2025-08",
      bullets: ["Python"],
    },
  ],
  projects: [],
};

const prompts: string[] = [];
const fakeCv = {
  purpose: "cv",
  model: "fake-cv",
  generateObject: async ({ prompt }: { prompt: string }) => {
    prompts.push(prompt);
    return extraction;
  },
} as unknown as CvLlm;
const fakeEmbedder: Embedder = {
  model: "fake",
  embedPassages: async (t) => t.map(() => Array(384).fill(0.05)),
  embedQuery: async () => Array(384).fill(0.05),
};

let pool: pg.Pool;
let blobs: FsBlobStore;
const work = () => {
  const { match_user: _, ...taskList } = createTaskList({ cvLlm: fakeCv, embedder: fakeEmbedder, blobs });
  return runOnce({ connectionString, taskList });
};
const enqueue = (userId: string, cvId: string) =>
  pool.query(
    `SELECT graphile_worker.add_job('profile_build', json_build_object('userId', $1::text, 'cvId', $2::text))`,
    [userId, cvId],
  );

beforeAll(async () => {
  pool = await freshDatabase();
  blobs = new FsBlobStore(await mkdtemp(join(tmpdir(), "tadpole-worker-blobs-")));
  await pool.query(
    `INSERT INTO "user" (id, name, email, is_anonymous) VALUES ('u1', 'Student', 'a@anon.invalid', true)`,
  );
  await blobs.put("cv/u1/cv1.pdf", readFileSync(new URL("./fixtures/cv-example.pdf", import.meta.url)));
  await pool.query(
    `INSERT INTO cv_files (id, user_id, blob_key, sha256, size_bytes, sectors) VALUES ('cv1','u1','cv/u1/cv1.pdf','s',1,'{tech,quant}')`,
  );
  await blobs.put("cv/u1/scan.pdf", new TextEncoder().encode("%PDF-1.4\n%%EOF"));
  await pool.query(
    `INSERT INTO cv_files (id, user_id, blob_key, sha256, size_bytes) VALUES ('scan','u1','cv/u1/scan.pdf','s2',1)`,
  );
});
afterAll(() => pool.end());

describe("profile_build", () => {
  it("sends only redacted text to the cv model and saves an unconfirmed profile", async () => {
    await enqueue("u1", "cv1");
    await work();

    expect(prompts).toHaveLength(1);
    const sent = prompts[0] ?? "";
    expect(sent).toContain("Order book simulator");
    expect(sent).not.toMatch(/Jane|Smith|7700|example\.ac\.uk|linkedin|github|LS2/i);

    const { rows } = await pool.query(
      `SELECT p.confirmed_at, p.year_of_study, p.grad_year, p.wanted_types, p.sectors, p.profile, c.status, c.text_blob_key
       FROM profiles p JOIN cv_files c ON c.id = p.source_cv_id WHERE p.user_id = 'u1'`,
    );
    const r = rows[0];
    expect(r).toMatchObject({ confirmed_at: null, status: "parsed", sectors: ["tech", "quant"] });
    expect(r.text_blob_key).toBe("cv-text/u1/cv1.txt");
    expect(r.grad_year).toBe(2029);
    expect(r.wanted_types.length).toBeGreaterThan(0);
    expect(r.profile.skills[0].evidence).toEqual(["x1"]);
    expect(await blobs.get("cv-text/u1/cv1.txt")).not.toBeNull();
  });

  it("marks a PDF with no text layer as needing OCR without calling the model", async () => {
    prompts.length = 0;
    await enqueue("u1", "scan");
    await work();
    expect(prompts).toHaveLength(0);
    const { rows } = await pool.query(`SELECT status FROM cv_files WHERE id = 'scan'`);
    expect(["needs_ocr", "failed"]).toContain(rows[0].status);
  });
});
