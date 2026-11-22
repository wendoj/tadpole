import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { FsBlobStore } from "@tadpole/storage";
import { runOnce } from "graphile-worker";
import type pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Email } from "../src/email.ts";
import type { Embedder } from "../src/embed.ts";
import { createTaskList } from "../src/tasks.ts";
import { connectionString, freshDatabase } from "./db.ts";

const embedder = { model: "x" } as Embedder;
const sent: Email[] = [];
let pool: pg.Pool;
let blobs: FsBlobStore;
const sweep = async () => {
  await pool.query(`SELECT graphile_worker.add_job('retention_sweep', '{}'::json)`);
  await runOnce({
    connectionString,
    taskList: createTaskList({ embedder, blobs, sendEmail: async (e) => void sent.push(e) }),
  });
};
const exists = async (sql: string, v: unknown[] = []) => ((await pool.query(sql, v)).rowCount ?? 0) > 0;

async function user(id: string, o: { anon?: boolean; created?: string; active?: string } = {}) {
  await pool.query(
    `INSERT INTO "user" (id, name, email, is_anonymous, created_at, last_active_at)
     VALUES ($1, 'S', $1 || '@x.com', $2, now() - $3::interval, now() - $4::interval)`,
    [id, o.anon ?? false, o.created ?? "0 days", o.active ?? "0 days"],
  );
  await blobs.put(`cv/${id}/c.pdf`, "pdf");
  await pool.query(
    `INSERT INTO cv_files (id, user_id, blob_key, sha256, size_bytes) VALUES ($1 || '-cv', $1, 'cv/' || $1 || '/c.pdf', 's', 3)`,
    [id],
  );
}

beforeAll(async () => {
  pool = await freshDatabase();
  blobs = new FsBlobStore(await mkdtemp(join(tmpdir(), "tadpole-retention-")));
  await user("anon-old", { anon: true, created: "7 days 1 minute" });
  await user("anon-new", { anon: true, created: "6 days" });
  await user("idle", { active: "11 months 2 days" });
  await user("gone", { active: "13 months" });
  await pool.query(
    `INSERT INTO notifications (id, user_id, kind, dedup_key, sent_at) VALUES ('n1', 'gone', 'inactivity_warning', 'w', now() - interval '31 days')`,
  );
  await pool.query(`INSERT INTO upload_limits (day, ip_hash, count) VALUES (current_date - 3, 'h', 1)`);
});
afterAll(() => pool.end());

describe("retention_sweep", () => {
  it("deletes anonymous users after 7 days with their files, and nothing younger", async () => {
    await sweep();
    expect(await exists(`SELECT 1 FROM "user" WHERE id = 'anon-old'`)).toBe(false);
    expect(await exists(`SELECT 1 FROM cv_files WHERE user_id = 'anon-old'`)).toBe(false);
    expect(await blobs.get("cv/anon-old/c.pdf")).toBeNull();
    expect(await exists(`SELECT 1 FROM "user" WHERE id = 'anon-new'`)).toBe(true);
    expect(await blobs.get("cv/anon-new/c.pdf")).not.toBeNull();
  });

  it("warns after 11 months idle, once, and deletes after 12 months once warned 30 days ago", async () => {
    expect(sent.map((e) => e.to)).toEqual(["idle@x.com"]);
    expect(await exists(`SELECT 1 FROM "user" WHERE id = 'idle'`)).toBe(true);
    expect(await exists(`SELECT 1 FROM "user" WHERE id = 'gone'`)).toBe(false);
    expect(await blobs.get("cv/gone/c.pdf")).toBeNull();

    await sweep();
    expect(sent).toHaveLength(1);
  });

  it("clears old rate-limit rows", async () => {
    expect(await exists(`SELECT 1 FROM upload_limits`)).toBe(false);
  });
});
