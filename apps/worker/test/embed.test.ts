import { describe, expect, it } from "vitest";
import { EMBEDDING_DIMENSIONS, localEmbedder } from "../src/embed.ts";

const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * (b[i] ?? 0), 0);

describe("localEmbedder", () => {
  it("returns normalized 384-dim vectors that rank a relevant job above an unrelated one", async () => {
    const e = localEmbedder();
    const [swe, chef] = await e.embedPassages([
      "Software Engineering Intern, London. Python, distributed systems, 10-week summer internship.",
      "Head Chef, Manchester restaurant. Menu planning, kitchen management.",
    ]);
    const query = await e.embedQuery("Computer science student looking for a summer internship in software");

    expect(swe).toHaveLength(EMBEDDING_DIMENSIONS);
    expect(dot(swe ?? [], swe ?? [])).toBeCloseTo(1, 3);
    expect(dot(query, swe ?? [])).toBeGreaterThan(dot(query, chef ?? []));
  }, 120_000);
});
