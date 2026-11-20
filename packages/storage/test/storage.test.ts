import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { FsBlobStore } from "../src/index.ts";

const dir = await mkdtemp(join(tmpdir(), "tadpole-blobs-"));
const store = new FsBlobStore(dir);
afterAll(() => rm(dir, { recursive: true, force: true }));

describe("FsBlobStore", () => {
  it("round-trips, deletes, and returns null for missing keys", async () => {
    await store.put("cv/u1/cv1.pdf", "hello");
    expect(new TextDecoder().decode((await store.get("cv/u1/cv1.pdf")) ?? undefined)).toBe("hello");
    await store.delete("cv/u1/cv1.pdf");
    expect(await store.get("cv/u1/cv1.pdf")).toBeNull();
  });

  it.each(["../etc/passwd", "/abs", "a//b", "cv/../../x", ""])("rejects unsafe key %j", async (key) => {
    await expect(store.put(key, "x")).rejects.toThrow(/invalid blob key/);
  });
});
