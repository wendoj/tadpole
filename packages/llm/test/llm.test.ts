import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { JobEnrichment } from "@tadpole/schema";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  costMicroUsd,
  createLlms,
  enrichJob,
  GEMINI_OPENAI_BASE_URL,
  type LlmCall,
  LlmOutputError,
  loadPrompt,
  modelVersion,
  PROMPTS,
  redactCv,
  requestRouting,
  toProviderSchema,
} from "../src/index.ts";

const enrichment = {
  opportunityType: "summer_internship",
  startSeason: "summer-2027",
  durationMonths: 3,
  coopTermLengths: [],
  eligibleYears: ["penultimate"],
  gradYearMin: 2028,
  gradYearMax: 2028,
  degreeReqs: [{ minClass: "2:1", subjects: ["Computer Science"] }],
  rightToWork: "unknown",
  skills: ["Python", " python", "SQL"],
  summary: `  ${"Builds data pipelines. ".repeat(80)}`,
};

let server: Server;
let baseURL = "";
const requests: { auth: string | undefined; body: Record<string, unknown> }[] = [];
let reply: string = JSON.stringify(enrichment);

beforeAll(async () => {
  server = createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => {
      raw += c;
    });
    req.on("end", () => {
      requests.push({ auth: req.headers.authorization, body: JSON.parse(raw) });
      res.setHeader("content-type", "application/json");
      res.end(
        JSON.stringify({
          id: "x",
          object: "chat.completion",
          created: 0,
          model: "m",
          choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: reply } }],
          usage: { prompt_tokens: 120, completion_tokens: 40, total_tokens: 160 },
        }),
      );
    });
  });
  await new Promise<void>((r) => server.listen(0, r));
  baseURL = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
});
afterAll(() => new Promise<void>((r) => server.close(() => r())));

const env = () => ({
  LLM_JOBS_BASE_URL: baseURL,
  LLM_JOBS_API_KEY: "jobs-key",
  LLM_JOBS_MODEL: "gemini-flash-lite",
  LLM_CV_BASE_URL: baseURL,
  LLM_CV_API_KEY: "cv-key",
  LLM_CV_MODEL: "gemini-flash-lite",
});

describe("createLlms", () => {
  it("refuses one key for both projects", () => {
    expect(() => createLlms({ ...env(), LLM_CV_API_KEY: "jobs-key" })).toThrow(/different keys/);
  });
  it("requires both configurations", () => {
    expect(() => createLlms({ ...env(), LLM_CV_MODEL: undefined })).toThrow(/LLM_CV_/);
  });
});

describe("requestRouting", () => {
  it("requires zero-retention routing for cv requests sent to OpenRouter, including the EU host", () => {
    for (const url of ["https://openrouter.ai/api/v1", "https://eu.openrouter.ai/api/v1"]) {
      expect(requestRouting("cv", url)).toEqual({ provider: { zdr: true, data_collection: "deny" } });
    }
  });
  it("adds nothing for jobs requests or other providers", () => {
    expect(requestRouting("jobs", "https://openrouter.ai/api/v1")).toEqual({});
    expect(requestRouting("cv", GEMINI_OPENAI_BASE_URL)).toEqual({});
    expect(requestRouting("cv", "https://notopenrouter.ai/v1")).toEqual({});
  });
});

describe("enrichJob", () => {
  it("sends the posting with the jobs key, validates the reply and logs the call", async () => {
    const calls: LlmCall[] = [];
    const { jobs } = createLlms(env(), (c) => calls.push(c));
    const out = await enrichJob(jobs, {
      company: "Acme",
      title: "SWE Intern",
      locations: ["London"],
      descriptionMd: "Penultimate-year students, 2:1 in Computer Science. Python and SQL.",
    });
    expect(out.opportunityType).toBe("summer_internship");
    expect(out.skills).toEqual(["python", "sql"]);
    expect(out.summary.startsWith("Builds")).toBe(true);
    expect(out.summary.length).toBeLessThanOrEqual(1_200);

    const req = requests.at(-1);
    expect(req?.auth).toBe("Bearer jobs-key");
    expect(JSON.stringify(req?.body)).toContain("SWE Intern");
    expect((req?.body.response_format as { type: string } | undefined)?.type).toBe("json_schema");
    expect(calls).toEqual([
      expect.objectContaining({
        purpose: "jobs",
        feature: "job_enrich",
        inputTokens: 120,
        outputTokens: 40,
        ok: true,
      }),
    ]);
  });

  it("rejects output that does not match the schema and still logs the call", async () => {
    reply = JSON.stringify({ ...enrichment, opportunityType: "sophomore_thing" });
    const calls: LlmCall[] = [];
    const { jobs } = createLlms(env(), (c) => calls.push(c));
    await expect(
      enrichJob(jobs, { company: "A", title: "T", locations: [], descriptionMd: "d" }),
    ).rejects.toBeInstanceOf(LlmOutputError);
    expect(calls[0]?.ok).toBe(false);
    reply = JSON.stringify(enrichment);
  });
});

describe("toProviderSchema", () => {
  it("uses OpenAPI-style nullable and drops unsupported keywords", () => {
    const s = JSON.stringify(toProviderSchema(JobEnrichment));
    expect(s).toContain('"nullable":true');
    expect(s).not.toContain("additionalProperties");
    expect(s).not.toContain("$schema");
  });
});

describe("redactCv", () => {
  it("removes name, email, phone, links and postcode but keeps years and grades", () => {
    const cv = [
      "Jane Q Smith",
      "jane.smith@uni.ac.uk | +44 7700 900123 | linkedin.com/in/janesmith | github.com/jsmith",
      "12 Example Road, London SW1A 1AA",
      "BSc Computer Science, 2024-2027, predicted 2:1. Smith Prize for best project.",
      "Portfolio: https://jane.dev",
    ].join("\n");
    const { text, counts } = redactCv(cv, { fullName: "Jane Q Smith" });
    expect(text).not.toMatch(/jane|smith|7700|SW1A|linkedin|github|jane\.dev/i);
    expect(text).toContain("2024-2027");
    expect(text).toContain("2:1");
    expect(counts).toMatchObject({ email: 1, phone: 1, postcode: 1, url: 3 });
    expect(counts.name).toBeGreaterThanOrEqual(2);
  });
});

describe("prompts", () => {
  it("loads every registered prompt", () => {
    expect(loadPrompt(PROMPTS.enrichJob)).toContain("{{posting}}");
    expect(loadPrompt(PROMPTS.parseCv)).toContain("{{cv}}");
    expect(loadPrompt(PROMPTS.rerankMatch)).toMatch(/\{\{profile\}\}[\s\S]*\{\{postings\}\}/);
  });
  it("rejects path-like names", () => {
    expect(() => loadPrompt({ name: "../secret", version: 1 })).toThrow(/invalid prompt ref/);
  });
  it("formats model_version", () => {
    expect(modelVersion(PROMPTS.enrichJob, "m")).toBe("enrich-job@v2:m");
  });
});
describe("costMicroUsd", () => {
  it("prices known models per token and leaves unknown ones at zero", () => {
    expect(costMicroUsd("eu.anthropic.claude-haiku-4-5-20251001-v1:0", 3_536, 238)).toBe(5_199);
    expect(costMicroUsd("amazon.nova-lite-v1:0", 1_000_000, 0)).toBe(60_000);
    expect(costMicroUsd("someone-else", 1_000, 1_000)).toBe(0);
  });
});
