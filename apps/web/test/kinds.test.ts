import { describe, expect, it } from "vitest";
import { deadlineText, kindOf, shortDate } from "../src/lib/kinds.ts";

describe("deadlineText", () => {
  const now = new Date("2026-11-20T12:00:00Z");
  it("states the date and how long is left", () => {
    expect(deadlineText(new Date("2026-12-06T23:59:00Z"), false, now)).toBe("Closes 6 Dec, in 17 days");
    expect(deadlineText(new Date("2026-11-21T10:00:00Z"), false, now)).toBe("Closes 21 Nov, tomorrow");
  });
  it("never invents a date", () => {
    expect(deadlineText(null, true, now)).toBe("Rolling, apply early");
    expect(deadlineText(null, false, now)).toBe("No closing date given");
  });
});

describe("shortDate", () => {
  const now = new Date("2026-11-20T12:00:00Z");
  it("gives the day and month, and the year only for another year", () => {
    expect(shortDate(new Date("2026-11-03T09:00:00Z"), now)).toBe("3 Nov");
    expect(shortDate(new Date("2025-09-30T09:00:00Z"), now)).toBe("30 Sept 2025");
  });
});
describe("kindOf", () => {
  it("maps opportunity types onto DESIGN.md's families", () => {
    expect(kindOf("off_cycle_internship")).toBe("internship");
    expect(kindOf("spring_week")).toBe("spring-week");
    expect(kindOf("coop")).toBe("other");
  });
});
