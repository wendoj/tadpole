export type YearOfStudy = "first" | "penultimate" | "final" | "graduate";

export type Degree = {
  startYear: number | null;
  expectedEnd: string | null;
  courseLengthYears: number | null;
  hasPlacementYear: boolean;
};

/** UK academic years start in September; September 2026 to August 2027 is academic year 2026. */
export const academicYear = (d: Date) => (d.getUTCMonth() >= 8 ? d.getUTCFullYear() : d.getUTCFullYear() - 1);

/**
 * Works out year of study from the degree the student is on now. The student confirms it
 * in onboarding, so this only needs to be a good first guess.
 */
export function deriveStudy(
  degree: Degree | undefined,
  now = new Date(),
): { yearOfStudy: YearOfStudy | null; gradYear: number | null } {
  if (!degree) return { yearOfStudy: null, gradYear: null };
  const length = (degree.courseLengthYears ?? 3) + (degree.hasPlacementYear ? 1 : 0);
  const endYear = degree.expectedEnd
    ? Number(degree.expectedEnd.slice(0, 4))
    : degree.startYear !== null
      ? degree.startYear + length
      : null;
  if (endYear === null || Number.isNaN(endYear)) return { yearOfStudy: null, gradYear: null };

  const yearsLeft = endYear - academicYear(now);
  const yearOfStudy: YearOfStudy =
    yearsLeft <= 0 ? "graduate" : yearsLeft === 1 ? "final" : yearsLeft === 2 ? "penultimate" : "first";
  return { yearOfStudy, gradYear: endYear };
}

/** What a student in each year usually applies for (DESIGN/PRODUCT users section). */
export function defaultOpportunityTypes(year: YearOfStudy | null): string[] {
  switch (year) {
    case "first":
      return ["spring_week", "summer_internship"];
    case "penultimate":
      return ["summer_internship", "placement", "off_cycle_internship"];
    case "final":
    case "graduate":
      return ["graduate_scheme", "off_cycle_internship"];
    default:
      return ["summer_internship", "placement", "spring_week", "graduate_scheme"];
  }
}

/** The eligibility values a job may list that this student satisfies. */
export function eligibleFor(year: YearOfStudy | null, hasPlacementYear: boolean): string[] {
  if (!year) return [];
  return hasPlacementYear && year === "penultimate" ? [year, "placement_year"] : [year];
}
