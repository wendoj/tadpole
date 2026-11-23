import type { CvLlm } from "@tadpole/llm";
import type { Handler } from "../defineTask.ts";
import { rerankTop } from "../matching.ts";

/** Reasons for the top matches still without one, in batched calls (spec §7.2). Queued by match_job. */
export const rerankUser =
  (cvLlm: CvLlm): Handler<"rerank_user"> =>
  async ({ userId }, helpers) => {
    await rerankTop(helpers.withPgClient, cvLlm, userId, (m) => helpers.logger.warn(m));
  };
