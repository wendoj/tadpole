import { describe, expect, it } from "vitest";
import { loadPrompt, modelVersion, PROMPTS } from "../src/index.ts";

describe("prompts", () => {
  it("loads every registered prompt", () => {
    for (const ref of Object.values(PROMPTS)) expect(loadPrompt(ref)).toContain("{{posting}}");
  });
  it("rejects path-like names", () => {
    expect(() => loadPrompt({ name: "../secret", version: 1 })).toThrow(/invalid prompt ref/);
  });
  it("formats model_version", () => {
    expect(modelVersion(PROMPTS.enrichJob, "m")).toBe("enrich-job@v1:m");
  });
});
