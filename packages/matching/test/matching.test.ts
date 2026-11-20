import { describe, expect, it } from "vitest";
import { closingSoon, hybridScore, recencyScore, skillJaccard } from "../src/index.ts";

const now = new Date("2026-11-20T12:00:00Z");
const daysAgo = (d: number) => new Date(now.getTime() - d * 86_400_000);

describe("skillJaccard", () => {
  it("is case-insensitive and bounded", () => {
    expect(skillJaccard(["Go", "SQL"], ["go", "sql"])).toBe(1);
    expect(skillJaccard(["Go", "SQL"], ["Go", "Rust"])).toBeCloseTo(1 / 3);
    expect(skillJaccard([], [])).toBe(0);
  });
});

describe("recencyScore", () => {
  it("halves every 14 days and never exceeds 1", () => {
    expect(recencyScore(daysAgo(0), now)).toBe(1);
    expect(recencyScore(daysAgo(14), now)).toBeCloseTo(0.5);
    expect(recencyScore(daysAgo(-3), now)).toBe(1);
  });
});

describe("hybridScore", () => {
  it("uses 0.6 / 0.3 / 0.1 by default", () => {
    expect(hybridScore({ vector: 1, skill: 0, recency: 0 })).toBeCloseTo(0.6);
    expect(hybridScore({ vector: 0.5, skill: 0.5, recency: 1 })).toBeCloseTo(0.55);
  });
});

describe("closingSoon", () => {
  it("flags jobs closing within 7 days, not past or far-off ones", () => {
    expect(closingSoon(daysAgo(-3), now)).toBe(true);
    expect(closingSoon(daysAgo(-10), now)).toBe(false);
    expect(closingSoon(daysAgo(1), now)).toBe(false);
    expect(closingSoon(null, now)).toBe(false);
  });
});
