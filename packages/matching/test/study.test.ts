import { describe, expect, it } from "vitest";
import { academicYear, defaultOpportunityTypes, deriveStudy } from "../src/index.ts";

const nov2026 = new Date("2026-11-20T00:00:00Z");
const deg = (o: Partial<Parameters<typeof deriveStudy>[0] & object> = {}) => ({
  startYear: 2025,
  expectedEnd: null,
  courseLengthYears: 3,
  hasPlacementYear: false,
  ...o,
});

describe("deriveStudy", () => {
  it("uses the September academic year", () => {
    expect(academicYear(new Date("2026-08-31T00:00:00Z"))).toBe(2025);
    expect(academicYear(new Date("2026-09-01T00:00:00Z"))).toBe(2026);
  });

  it("works out years from start year and course length", () => {
    expect(deriveStudy(deg({ startYear: 2026 }), nov2026)).toEqual({ yearOfStudy: "first", gradYear: 2029 });
    expect(deriveStudy(deg({ startYear: 2025 }), nov2026)).toEqual({
      yearOfStudy: "penultimate",
      gradYear: 2028,
    });
    expect(deriveStudy(deg({ startYear: 2024 }), nov2026)).toEqual({ yearOfStudy: "final", gradYear: 2027 });
    expect(deriveStudy(deg({ startYear: 2022 }), nov2026)).toEqual({
      yearOfStudy: "graduate",
      gradYear: 2025,
    });
  });

  it("adds the placement year", () => {
    expect(deriveStudy(deg({ startYear: 2025, hasPlacementYear: true }), nov2026)).toEqual({
      yearOfStudy: "first",
      gradYear: 2029,
    });
    expect(deriveStudy(deg({ startYear: 2024, hasPlacementYear: true }), nov2026).yearOfStudy).toBe(
      "penultimate",
    );
  });

  it("prefers a stated end date, and returns nulls when nothing is known", () => {
    expect(deriveStudy(deg({ startYear: null, expectedEnd: "2027-06" }), nov2026)).toEqual({
      yearOfStudy: "final",
      gradYear: 2027,
    });
    expect(deriveStudy(deg({ startYear: null }), nov2026)).toEqual({ yearOfStudy: null, gradYear: null });
    expect(deriveStudy(undefined, nov2026)).toEqual({ yearOfStudy: null, gradYear: null });
  });
});

describe("defaultOpportunityTypes", () => {
  it("suggests spring weeks to first years and graduate schemes to finalists", () => {
    expect(defaultOpportunityTypes("first")).toContain("spring_week");
    expect(defaultOpportunityTypes("final")).toContain("graduate_scheme");
    expect(defaultOpportunityTypes(null).length).toBeGreaterThan(2);
  });
});
