import { describe, expect, it } from "vitest";
import { jobKey, Profile, TASK_NAMES, TaskPayloads } from "../src/index.ts";

const hash = "a".repeat(64);

describe("task payloads", () => {
  it("accepts a valid job_enrich payload and rejects a bad hash", () => {
    expect(TaskPayloads["job_enrich"].safeParse({ jobId: "j1", contentHash: hash }).success).toBe(true);
    expect(TaskPayloads["job_enrich"].safeParse({ jobId: "j1", contentHash: "xyz" }).success).toBe(false);
  });

  it("gives per-entity job keys so pending duplicates collapse", () => {
    expect(jobKey("job_enrich", { jobId: "j1", contentHash: hash })).toBe("enrich:j1");
    expect(jobKey("apply_submit", { applicationId: "a1" })).toBe("apply_submit:a1");
    expect(jobKey("digest_daily", {})).toBeUndefined();
  });

  it("lists every task", () => {
    expect(TASK_NAMES).toContain("profile_build");
    expect(TASK_NAMES).toContain("rerank_user");
    expect(TASK_NAMES).toHaveLength(12);
  });
});

describe("profile", () => {
  it("requires at least one target country", () => {
    const result = Profile.shape.preferences.safeParse({
      opportunityTypes: ["placement"],
      targetCountries: [],
      locations: [],
      remoteOk: true,
      sectors: [],
      workAuth: [],
      coopTermLengths: [],
      minSalary: null,
    });
    expect(result.success).toBe(false);
  });
});
