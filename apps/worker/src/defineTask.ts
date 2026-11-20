import { type TaskName, type TaskPayload, TaskPayloads } from "@tadpole/schema";
import type { JobHelpers, Task } from "graphile-worker";

export type Handler<T extends TaskName> = (payload: TaskPayload<T>, helpers: JobHelpers) => Promise<void>;

/**
 * Wraps a handler with payload validation. A payload that fails its schema is a
 * bug in the producer, so retrying cannot help: it is logged and completed.
 */
export function defineTask<T extends TaskName>(name: T, handler: Handler<T>): Task {
  const schema = TaskPayloads[name];
  return async (raw, helpers) => {
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      helpers.logger.error(`invalid payload for ${name}; dropping job`, {
        jobId: helpers.job.id,
        issues: parsed.error.issues,
      });
      return;
    }
    await handler(parsed.data as TaskPayload<T>, helpers);
  };
}

/** Placeholder for tasks built in later milestones. Completes without doing work. */
export const notYet =
  <T extends TaskName>(name: T, milestone: string): Handler<T> =>
  async (_payload, helpers) => {
    helpers.logger.info(`${name} is not implemented until ${milestone}; skipping`);
  };
