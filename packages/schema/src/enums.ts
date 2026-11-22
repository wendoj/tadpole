// Single source for every enumerated value. The database CHECK constraints in
// @tadpole/db are built from these arrays, and json/enums.json (exported from here)
// is what the Go crawler's constants are tested against.

export const ATS_TYPES = [
  "greenhouse",
  "lever",
  "ashby",
  "smartrecruiters",
  "workable",
  "workday",
  "custom",
] as const;

export const CRAWL_STATUSES = ["ok", "not_modified", "not_found", "error"] as const;
export const CRAWL_TRIGGERS = ["schedule", "admin", "retry"] as const;

export const WORK_MODES = ["onsite", "hybrid", "remote", "unknown"] as const;

export const OPPORTUNITY_TYPES = [
  "summer_internship",
  "placement",
  "spring_week",
  "off_cycle_internship",
  "coop",
  "graduate_scheme",
  "apprenticeship",
  "other_early_careers",
  "not_early_careers",
] as const;

export const CURRENCIES = ["GBP", "USD", "CAD"] as const;
export const SALARY_PERIODS = ["year", "month", "week", "day", "hour"] as const;

export const ELIGIBLE_YEARS = ["first", "penultimate", "final", "graduate", "placement_year"] as const;
export const YEARS_OF_STUDY = ["first", "penultimate", "final", "graduate"] as const;

export const RIGHT_TO_WORK = ["required", "sponsorship_available", "student_visa_ok", "unknown"] as const;

export const JOB_STATUSES = ["open", "closed"] as const;

export const COUNTRIES = ["GB", "US", "CA"] as const;

export const CV_STATUSES = ["uploaded", "parsed", "needs_ocr", "failed"] as const;

export const MODES = ["scan", "assist", "auto"] as const;
export const APPLICATION_MODES = ["manual", "assist", "auto"] as const;

export const APPLICATION_STATUSES = [
  "draft",
  "verifying",
  "generating",
  "awaiting_approval",
  "submitting",
  "submitted",
  "needs_human",
  "failed",
  "job_closed",
  "expired",
] as const;

export const NOTIFICATION_KINDS = [
  "digest",
  "deadline_7d",
  "deadline_1d",
  "application_update",
  "inactivity_warning",
] as const;

export const SECTORS = ["tech", "quant", "finance", "consulting", "other"] as const;

export const SUBSCRIPTION_STATUSES = [
  "trialing",
  "active",
  "past_due",
  "canceled",
  "incomplete",
  "unpaid",
] as const;

export const APPLY_PROMPT_STATES = ["pending", "yes", "not_yet", "dismissed"] as const;

export const ENUMS = {
  atsTypes: ATS_TYPES,
  crawlStatuses: CRAWL_STATUSES,
  crawlTriggers: CRAWL_TRIGGERS,
  workModes: WORK_MODES,
  opportunityTypes: OPPORTUNITY_TYPES,
  currencies: CURRENCIES,
  salaryPeriods: SALARY_PERIODS,
  eligibleYears: ELIGIBLE_YEARS,
  yearsOfStudy: YEARS_OF_STUDY,
  rightToWork: RIGHT_TO_WORK,
  jobStatuses: JOB_STATUSES,
  countries: COUNTRIES,
  cvStatuses: CV_STATUSES,
  modes: MODES,
  applicationModes: APPLICATION_MODES,
  applicationStatuses: APPLICATION_STATUSES,
  notificationKinds: NOTIFICATION_KINDS,
  sectors: SECTORS,
  subscriptionStatuses: SUBSCRIPTION_STATUSES,
  applyPromptStates: APPLY_PROMPT_STATES,
} as const;
