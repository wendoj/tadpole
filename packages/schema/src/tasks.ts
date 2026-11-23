import { z } from "zod";

// graphile-worker task payloads. The Go crawler produces job_enrich and job_embed,
// so those two shapes are exported to json/ and checked by a Go contract test.

const Id = z.string().min(1);
const Hash = z.string().regex(/^[0-9a-f]{64}$/, "sha256 hex");

export const TaskPayloads = {
  job_enrich: z.object({ jobId: Id, contentHash: Hash }),
  job_embed: z.object({ jobId: Id, contentHash: Hash }),
  match_job: z.object({ jobId: Id }),
  match_user: z.object({ userId: Id }),
  rerank_user: z.object({ userId: Id }),
  profile_build: z.object({ userId: Id, cvId: Id }),
  apply_verify: z.object({ applicationId: Id }),
  apply_generate: z.object({ applicationId: Id }),
  apply_submit: z.object({ applicationId: Id }),
  digest_daily: z.object({}).loose(),
  alerts_deadlines: z.object({}).loose(),
  retention_sweep: z.object({}).loose(),
} as const;

export type TaskName = keyof typeof TaskPayloads;
export type TaskPayload<T extends TaskName> = z.infer<(typeof TaskPayloads)[T]>;

export const TASK_NAMES = Object.keys(TaskPayloads) as TaskName[];

export function jobKey<T extends TaskName>(task: T, payload: TaskPayload<T>): string | undefined {
  const p = payload as Record<string, string>;
  switch (task) {
    case "job_enrich":
      return `enrich:${p.jobId}`;
    case "job_embed":
      return `embed:${p.jobId}`;
    case "match_job":
      return `match-job:${p.jobId}`;
    case "match_user":
      return `match-user:${p.userId}`;
    case "rerank_user":
      return `rerank:${p.userId}`;
    case "profile_build":
      return `profile:${p.cvId}`;
    case "apply_verify":
    case "apply_generate":
    case "apply_submit":
      return `${task}:${p.applicationId}`;
    default:
      return undefined;
  }
}
