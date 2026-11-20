// LLM access for the worker. M0 holds only the prompt versioning contract;
// provider setup (Vercel AI SDK), extraction, rerank, letters and grounding land in M2–M4.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const promptsDir = join(dirname(fileURLToPath(import.meta.url)), "..", "prompts");

export type PromptRef = { name: string; version: number };

/** Loads prompts/{name}.v{version}.md. Prompts are never edited in place: a change is a new version. */
export function loadPrompt(ref: PromptRef): string {
  if (!/^[a-z][a-z0-9-]*$/.test(ref.name) || !Number.isInteger(ref.version) || ref.version < 1) {
    throw new Error(`invalid prompt ref ${JSON.stringify(ref)}`);
  }
  return readFileSync(join(promptsDir, `${ref.name}.v${ref.version}.md`), "utf8");
}

/** Stored with every LLM result (spec §7.3), e.g. "enrich-job@v1:gpt-4.1-mini". */
export const modelVersion = (ref: PromptRef, model: string) => `${ref.name}@v${ref.version}:${model}`;

export const PROMPTS = {
  enrichJob: { name: "enrich-job", version: 1 },
} as const satisfies Record<string, PromptRef>;
