import { describe, expect, it } from "vitest";
import { guessName, keepKnownEvidence, redactCv } from "../src/index.ts";

describe("guessName", () => {
  it("takes a name-shaped first line and ignores everything else", () => {
    expect(guessName("Jane Q Smith\njane@x.com")).toBe("Jane Q Smith");
    expect(guessName("\n  Priya Patel  \nLeeds")).toBe("Priya Patel");
    expect(guessName("Curriculum Vitae 2026\nJane")).toBeUndefined();
    expect(guessName("jane.smith@uni.ac.uk | 07700 900123")).toBeUndefined();
  });

  it("redacts the guessed name when no account name is known", () => {
    const { text, counts } = redactCv("Priya Patel\nPriya led the robotics society.");
    expect(text).not.toContain("Priya");
    expect(counts.name).toBe(2);
  });
});

describe("keepKnownEvidence", () => {
  it("drops evidence ids that point at no CV item", () => {
    const p = keepKnownEvidence({
      education: [],
      experience: [{ id: "x1", org: "A", role: "R", start: null, end: null, bullets: [] }],
      projects: [],
      skills: [{ name: "python", evidence: ["x1", "x9"] }],
    });
    expect(p.skills[0]?.evidence).toEqual(["x1"]);
  });
});
