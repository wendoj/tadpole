import { describe, expect, it } from "vitest";
import { greenhouse } from "../src/adapters/greenhouse.ts";
import { createApp } from "../src/app.ts";

const token = "test-token-123456";
const app = createApp({ token, adapters: [greenhouse] });
const post = (path: string, body: unknown, auth = `Bearer ${token}`) =>
  app.request(path, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: auth },
    body: JSON.stringify(body),
  });

const applyBody = (applyUrl: string) => ({
  applyUrl,
  atsType: "greenhouse",
  answers: [],
  files: { cvUrl: "https://blobs.example/cv.pdf" },
  screenshotUploadUrls: [],
  dryRun: true,
});

describe("applybot", () => {
  it("serves healthz without auth", async () => {
    expect((await app.request("/healthz")).status).toBe(200);
  });

  it("rejects missing or wrong tokens", async () => {
    expect((await post("/inspect", { applyUrl: "https://boards.greenhouse.io/a/jobs/1" }, "")).status).toBe(
      401,
    );
    expect(
      (await post("/apply", applyBody("https://boards.greenhouse.io/a/jobs/1"), "Bearer nope")).status,
    ).toBe(401);
  });

  it("validates the body", async () => {
    expect((await post("/apply", { applyUrl: "not a url" })).status).toBe(400);
  });

  it("returns needs_human rather than guessing", async () => {
    const res = await post("/apply", applyBody("https://boards.greenhouse.io/a/jobs/1"));
    const gh = (await res.json()) as { status: string };
    expect(gh.status).toBe("needs_human");
    const unknown = await (await post("/apply", applyBody("https://careers.example.com/apply/1"))).json();
    expect(unknown).toMatchObject({ status: "needs_human", reason: "unsupported application form" });
  });
});
