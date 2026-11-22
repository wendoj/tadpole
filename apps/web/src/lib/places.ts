/** Choices on the confirm step. Ids match the crawler's gazetteer (services/crawler normalize/location.go). */
export const UK_PLACES = [
  { id: "gb:london", label: "London" },
  { id: "gb:manchester", label: "Manchester" },
  { id: "gb:edinburgh", label: "Edinburgh" },
  { id: "gb:glasgow", label: "Glasgow" },
  { id: "gb:cambridge", label: "Cambridge" },
  { id: "gb:oxford", label: "Oxford" },
  { id: "gb:bristol", label: "Bristol" },
  { id: "gb:leeds", label: "Leeds" },
  { id: "gb:birmingham", label: "Birmingham" },
  { id: "gb:belfast", label: "Belfast" },
  { id: "gb:cardiff", label: "Cardiff" },
] as const;

export const GB_WORK_STATUSES = [
  { value: "citizen_or_settled", label: "British or Irish citizen, or settled status" },
  { value: "student_visa", label: "Student visa" },
  { value: "graduate_visa", label: "Graduate visa" },
  { value: "needs_sponsorship", label: "I'd need visa sponsorship" },
] as const;

export const YEAR_LABELS = {
  first: "First year (or not final or penultimate)",
  penultimate: "Penultimate year",
  final: "Final year",
  graduate: "Graduated",
} as const;
