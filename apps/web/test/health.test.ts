import { describe, expect, it } from "vitest";
import { checkHealth } from "../src/lib/health.ts";

describe("checkHealth", () => {
  it("is ok only when every dependency is up", async () => {
    const up = async () => true;
    const down = async () => false;
    const throws = async (): Promise<boolean> => {
      throw new Error("boom");
    };
    expect(await checkHealth({ db: up, blob: up })).toEqual({ ok: true, db: true, blob: true });
    expect(await checkHealth({ db: down, blob: up })).toEqual({ ok: false, db: false, blob: true });
    expect(await checkHealth({ db: up, blob: throws })).toEqual({ ok: false, db: true, blob: false });
  });
});
