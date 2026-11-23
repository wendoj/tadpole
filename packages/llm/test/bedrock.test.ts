import type { ConverseCommandInput } from "@aws-sdk/client-bedrock-runtime";
import { JobEnrichment } from "@tadpole/schema";
import { describe, expect, it } from "vitest";
import {
  bedrockLlm,
  createLlms,
  enrichJob,
  type LlmCall,
  LlmOutputError,
  toToolSchema,
} from "../src/index.ts";

const enrichment = {
  opportunityType: "placement",
  startSeason: "2027-28-placement",
  durationMonths: 12,
  coopTermLengths: [],
  eligibleYears: ["penultimate"],
  gradYearMin: null,
  gradYearMax: null,
  degreeReqs: [],
  rightToWork: "unknown",
  skills: ["python"],
  summary: "Python.",
};

const fake = (toolInput: unknown, sent: ConverseCommandInput[]) => async (input: ConverseCommandInput) => {
  sent.push(input);
  return {
    output: {
      message: {
        role: "assistant",
        content: [{ toolUse: { toolUseId: "t1", name: "job_enrichment", input: toolInput } }],
      },
    },
    usage: { inputTokens: 300, outputTokens: 60, totalTokens: 360 },
    stopReason: "tool_use",
    metrics: { latencyMs: 1 },
    $metadata: {},
  } as never;
};

describe("bedrockLlm", () => {
  it("forces the schema tool, validates the result and logs tokens", async () => {
    const sent: ConverseCommandInput[] = [];
    const calls: LlmCall[] = [];
    const llm = bedrockLlm(
      "jobs",
      { model: "amazon.nova-lite-v1:0", region: "eu-west-2", send: fake(enrichment, sent) },
      (c) => calls.push(c),
    );
    const out = await enrichJob(llm, {
      company: "Acme",
      title: "Placement",
      locations: ["London"],
      descriptionMd: "12 months",
    });

    expect(out.opportunityType).toBe("placement");
    expect(sent[0]?.modelId).toBe("amazon.nova-lite-v1:0");
    expect(sent[0]?.toolConfig?.toolChoice).toEqual({ tool: { name: "job_enrichment" } });
    expect(JSON.stringify(sent[0]?.messages)).toContain("12 months");
    expect(calls[0]).toMatchObject({ purpose: "jobs", inputTokens: 300, outputTokens: 60, ok: true });
  });

  it("rejects a result that doesn't match the schema", async () => {
    const llm = bedrockLlm(
      "jobs",
      { model: "m", region: "eu-west-2", send: fake({ ...enrichment, opportunityType: "nope" }, []) },
      () => {},
    );
    await expect(
      enrichJob(llm, { company: "A", title: "T", locations: [], descriptionMd: "d" }),
    ).rejects.toBeInstanceOf(LlmOutputError);
  });

  it("produces a plain JSON Schema for the tool", () => {
    const s = toToolSchema(JobEnrichment);
    expect(s.type).toBe("object");
    expect(s).not.toHaveProperty("$schema");
  });
});

describe("createLlms with bedrock", () => {
  it("builds both clients from region and model, with no API keys", () => {
    const { jobs, cv } = createLlms({
      LLM_JOBS_PROVIDER: "bedrock",
      LLM_JOBS_MODEL: "amazon.nova-lite-v1:0",
      LLM_CV_PROVIDER: "bedrock",
      LLM_CV_MODEL: "eu.anthropic.claude-haiku-5-5",
      AWS_REGION: "eu-west-2",
    });
    expect([jobs.model, cv.model]).toEqual(["amazon.nova-lite-v1:0", "eu.anthropic.claude-haiku-5-5"]);
  });

  it("requires a region and rejects unknown providers", () => {
    expect(() => createLlms({ LLM_JOBS_PROVIDER: "bedrock", LLM_JOBS_MODEL: "m" })).toThrow(/AWS_REGION/);
    expect(() => createLlms({ LLM_JOBS_PROVIDER: "vertex", LLM_JOBS_MODEL: "m" })).toThrow(/PROVIDER/);
  });
});
