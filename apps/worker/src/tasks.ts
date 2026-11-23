import type { CvLlm, JobsLlm } from "@tadpole/llm";
import type { TaskName } from "@tadpole/schema";
import type { BlobStore } from "@tadpole/storage";
import type { Task, TaskList } from "graphile-worker";
import { defineTask, notYet } from "./defineTask.ts";
import { type SendEmail, sendEmail } from "./email.ts";
import type { Embedder } from "./embed.ts";
import { alertsDeadlines } from "./tasks/alertsDeadlines.ts";
import { digestDaily } from "./tasks/digestDaily.ts";
import { jobEmbed } from "./tasks/jobEmbed.ts";
import { jobEnrich } from "./tasks/jobEnrich.ts";
import { matchJob } from "./tasks/matchJob.ts";
import { matchUser } from "./tasks/matchUser.ts";
import { profileBuild } from "./tasks/profileBuild.ts";
import { rerankUser } from "./tasks/rerankUser.ts";
import { retentionSweep } from "./tasks/retentionSweep.ts";

export type Deps = {
  jobsLlm?: JobsLlm;
  cvLlm?: CvLlm;
  embedder: Embedder;
  blobs?: BlobStore;
  sendEmail?: SendEmail;
};

/**
 * Tasks whose dependencies are missing are left out, so their jobs wait in the queue
 * for a worker that can run them instead of failing and retrying.
 */
export function createTaskList(deps: Deps): Partial<Record<TaskName, Task>> & TaskList {
  const all: Record<TaskName, Task | undefined> = {
    job_enrich: deps.jobsLlm ? defineTask("job_enrich", jobEnrich(deps.jobsLlm)) : undefined,
    job_embed: defineTask("job_embed", jobEmbed(deps.embedder)),
    match_job: defineTask("match_job", matchJob()),
    match_user: defineTask("match_user", matchUser({ embedder: deps.embedder, cvLlm: deps.cvLlm })),
    rerank_user: deps.cvLlm ? defineTask("rerank_user", rerankUser(deps.cvLlm)) : undefined,
    profile_build:
      deps.cvLlm && deps.blobs
        ? defineTask("profile_build", profileBuild({ cvLlm: deps.cvLlm, blobs: deps.blobs }))
        : undefined,
    apply_verify: defineTask("apply_verify", notYet("apply_verify", "M6")),
    apply_generate: defineTask("apply_generate", notYet("apply_generate", "M4")),
    apply_submit: defineTask("apply_submit", notYet("apply_submit", "M6")),
    digest_daily: defineTask("digest_daily", digestDaily({ sendEmail: deps.sendEmail ?? sendEmail })),
    alerts_deadlines: defineTask(
      "alerts_deadlines",
      alertsDeadlines({ sendEmail: deps.sendEmail ?? sendEmail }),
    ),
    retention_sweep: deps.blobs
      ? defineTask(
          "retention_sweep",
          retentionSweep({ blobs: deps.blobs, sendEmail: deps.sendEmail ?? sendEmail }),
        )
      : undefined,
  };
  return Object.fromEntries(Object.entries(all).filter(([, t]) => t)) as Partial<Record<TaskName, Task>>;
}

// Times are UTC. 07:00 UTC is 07:00 GMT / 08:00 BST.
export const crontab = `
0 7 * * * digest_daily ?max=1
0 8 * * * alerts_deadlines ?max=1
0 3 * * * retention_sweep ?max=1
`;
