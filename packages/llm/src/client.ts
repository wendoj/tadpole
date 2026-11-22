import OpenAI from "openai";
import { z } from "zod";

/**
 * "jobs" handles public job postings only; "cv" is the only client allowed to see
 * user data. They use separate keys with separate spend caps.
 */
export type Purpose = "jobs" | "cv";

export const GEMINI_OPENAI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/";

export type LlmCall = {
  purpose: Purpose;
  feature: string;
  model: string;
  promptVersion: string;
  userId?: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  ok: boolean;
};

export interface Llm<P extends Purpose> {
  readonly purpose: P;
  readonly model: string;
  generateObject<S extends z.ZodType>(req: {
    schema: S;
    schemaName: string;
    system: string;
    prompt: string;
    feature: string;
    promptVersion: string;
    userId?: string;
  }): Promise<z.infer<S>>;
}

export type JobsLlm = Llm<"jobs">;
export type CvLlm = Llm<"cv">;

type Env = Record<string, string | undefined>;

function config(purpose: Purpose, env: Env) {
  const p = `LLM_${purpose.toUpperCase()}_`;
  const apiKey = env[`${p}API_KEY`];
  const model = env[`${p}MODEL`];
  if (!apiKey || !model) throw new Error(`${p}API_KEY and ${p}MODEL must be set`);
  const baseURL = env[`${p}BASE_URL`] || GEMINI_OPENAI_BASE_URL;
  return { apiKey, model, baseURL, routing: requestRouting(purpose, baseURL) };
}

/** Spec §10: OpenRouter must only route CV requests to zero-retention endpoints that don't train. */
export function requestRouting(purpose: Purpose, baseURL: string): Record<string, unknown> {
  const host = new URL(baseURL).hostname;
  const isOpenRouter = host === "openrouter.ai" || host.endsWith(".openrouter.ai");
  return purpose === "cv" && isOpenRouter ? { provider: { zdr: true, data_collection: "deny" } } : {};
}

/** Builds both clients and refuses a configuration that would send CVs through the jobs project. */
export function createLlms(
  env: Env,
  onCall: (call: LlmCall) => void = () => {},
): { jobs: JobsLlm; cv: CvLlm } {
  const jobs = config("jobs", env);
  const cv = config("cv", env);
  if (jobs.apiKey === cv.apiKey) {
    throw new Error("LLM_JOBS_API_KEY and LLM_CV_API_KEY must be different keys");
  }
  return { jobs: openAiCompatible("jobs", jobs, onCall), cv: openAiCompatible("cv", cv, onCall) };
}

export class LlmOutputError extends Error {}

function openAiCompatible<P extends Purpose>(
  purpose: P,
  cfg: { apiKey: string; model: string; baseURL: string; routing: Record<string, unknown> },
  onCall: (call: LlmCall) => void,
): Llm<P> {
  const client = new OpenAI({ apiKey: cfg.apiKey, baseURL: cfg.baseURL, maxRetries: 2, timeout: 60_000 });
  return {
    purpose,
    model: cfg.model,
    async generateObject({ schema, schemaName, system, prompt, feature, promptVersion, userId }) {
      const started = Date.now();
      let ok = false;
      let usage: { prompt_tokens?: number; completion_tokens?: number } | undefined;
      try {
        const res = await client.chat.completions.create({
          model: cfg.model,
          temperature: 0,
          ...cfg.routing,
          messages: [
            { role: "system", content: system },
            { role: "user", content: prompt },
          ],
          response_format: {
            type: "json_schema",
            json_schema: { name: schemaName, schema: toProviderSchema(schema), strict: true },
          },
        });
        usage = res.usage;
        const text = res.choices[0]?.message.content ?? "";
        const parsed = schema.safeParse(parseJson(text));
        if (!parsed.success)
          throw new LlmOutputError(`${feature}: output failed schema: ${parsed.error.message}`);
        ok = true;
        return parsed.data;
      } finally {
        onCall({
          purpose,
          feature,
          model: cfg.model,
          promptVersion,
          userId,
          inputTokens: usage?.prompt_tokens ?? 0,
          outputTokens: usage?.completion_tokens ?? 0,
          latencyMs: Date.now() - started,
          ok,
        });
      }
    },
  };
}

function parseJson(text: string): unknown {
  const trimmed = text
    .trim()
    .replace(/^```(?:json)?\s*/, "")
    .replace(/```$/, "");
  try {
    return JSON.parse(trimmed);
  } catch {
    throw new LlmOutputError("model did not return JSON");
  }
}

/** Schema support follows OpenAPI 3.0 (nullable rather than type unions) and rejects some keywords. */
export function toProviderSchema(schema: z.ZodType): Record<string, unknown> {
  return strip(z.toJSONSchema(schema, { target: "openapi-3.0" })) as Record<string, unknown>;
}

const UNSUPPORTED = new Set(["$schema", "$id", "additionalProperties", "pattern", "format", "default"]);

function strip(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(strip);
  if (v && typeof v === "object") {
    return Object.fromEntries(
      Object.entries(v)
        .filter(([k]) => !UNSUPPORTED.has(k))
        .map(([k, x]) => [k, strip(x)]),
    );
  }
  return v;
}
