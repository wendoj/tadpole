import type { TaskName } from "@tadpole/schema";
import type { Task, TaskList } from "graphile-worker";
import { defineTask, notYet } from "./defineTask.ts";

// Every task in @tadpole/schema must be registered here; the satisfies check
// makes a missing one a type error.
export const taskList = {
  job_enrich: defineTask("job_enrich", notYet("job_enrich", "M2")),
  job_embed: defineTask("job_embed", notYet("job_embed", "M2")),
  match_job: defineTask("match_job", notYet("match_job", "M2")),
  match_user: defineTask("match_user", notYet("match_user", "M2")),
  profile_build: defineTask("profile_build", notYet("profile_build", "M2")),
  apply_verify: defineTask("apply_verify", notYet("apply_verify", "M6")),
  apply_generate: defineTask("apply_generate", notYet("apply_generate", "M4")),
  apply_submit: defineTask("apply_submit", notYet("apply_submit", "M6")),
  digest_daily: defineTask("digest_daily", notYet("digest_daily", "M3")),
  alerts_deadlines: defineTask("alerts_deadlines", notYet("alerts_deadlines", "M3")),
  retention_sweep: defineTask("retention_sweep", notYet("retention_sweep", "M2")),
} satisfies Record<TaskName, Task> & TaskList;

// Times are UTC. 07:00 UTC is 07:00 GMT / 08:00 BST.
export const crontab = `
0 7 * * * digest_daily ?max=1
0 8 * * * alerts_deadlines ?max=1
0 3 * * * retention_sweep ?max=1
`;
