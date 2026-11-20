import type { Adapter } from "./adapter.ts";

// Greenhouse-hosted forms. Filling them with Playwright lands in M6; until then
// every application is handed back to the user.
export const greenhouse: Adapter = {
  name: "greenhouse",
  matches: (url) =>
    url.hostname === "boards.greenhouse.io" ||
    url.hostname === "job-boards.greenhouse.io" ||
    url.searchParams.has("gh_jid"),
  async inspect() {
    return { open: true, atsType: "greenhouse", fields: [] };
  },
  async apply() {
    return {
      status: "needs_human",
      reason: "automatic Greenhouse applications are not available yet",
      screenshotKeys: [],
      unansweredFields: [],
    };
  },
};
