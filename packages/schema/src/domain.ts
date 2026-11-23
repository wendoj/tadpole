import { z } from "zod";
import {
  APPLICATION_STATUSES,
  ATS_TYPES,
  COUNTRIES,
  CURRENCIES,
  ELIGIBLE_YEARS,
  MODES,
  OPPORTUNITY_TYPES,
  RIGHT_TO_WORK,
  WORK_MODES,
  YEARS_OF_STUDY,
} from "./enums.ts";

export const AtsType = z.enum(ATS_TYPES);
export const OpportunityType = z.enum(OPPORTUNITY_TYPES);
export const WorkMode = z.enum(WORK_MODES);
export const Country = z.enum(COUNTRIES);
export const Currency = z.enum(CURRENCIES);
export const YearOfStudy = z.enum(YEARS_OF_STUDY);
export const EligibleYear = z.enum(ELIGIBLE_YEARS);
export const RightToWork = z.enum(RIGHT_TO_WORK);
export const Mode = z.enum(MODES);
export const ApplicationStatus = z.enum(APPLICATION_STATUSES);

// Per-country status. Coarse on purpose: the product filters on it and never advises on it.
export const WorkAuth = z.discriminatedUnion("country", [
  z.object({
    country: z.literal("GB"),
    status: z.enum(["citizen_or_settled", "student_visa", "graduate_visa", "needs_sponsorship"]),
  }),
  z.object({
    country: z.literal("US"),
    status: z.enum(["citizen_or_pr", "f1_student", "needs_sponsorship"]),
  }),
  z.object({ country: z.literal("CA"), status: z.enum(["citizen_or_pr", "study_permit", "needs_permit"]) }),
]);

const ItemId = z.string().min(1);

export const Profile = z.object({
  education: z.array(
    z.object({
      id: ItemId,
      institution: z.string(),
      course: z.string(),
      qualification: z.string(),
      startYear: z.number().int().nullable(),
      expectedEnd: z.string().nullable(),
      courseLengthYears: z.number().int().nullable(),
      hasPlacementYear: z.boolean(),
      coopProgram: z.boolean(),
      predictedOrAchieved: z.string().nullable(),
    }),
  ),
  yearOfStudy: YearOfStudy.nullable(),
  gradYear: z.number().int().nullable(),
  skills: z.array(z.object({ name: z.string(), evidence: z.array(ItemId) })),
  experience: z.array(
    z.object({
      id: ItemId,
      org: z.string(),
      role: z.string(),
      start: z.string().nullable(),
      end: z.string().nullable(),
      bullets: z.array(z.string()),
    }),
  ),
  projects: z.array(
    z.object({ id: ItemId, name: z.string(), bullets: z.array(z.string()), links: z.array(z.url()) }),
  ),
  preferences: z.object({
    opportunityTypes: z.array(OpportunityType).min(1),
    targetCountries: z.array(Country).min(1),
    locations: z.array(z.string()),
    remoteOk: z.boolean(),
    sectors: z.array(z.string()),
    workAuth: z.array(WorkAuth),
    coopTermLengths: z.array(z.number().int()),
    minSalary: z
      .object({
        amountMinor: z.number().int().nonnegative(),
        currency: Currency,
        period: z.enum(["year", "hour"]),
      })
      .nullable(),
  }),
});
export type Profile = z.infer<typeof Profile>;

export const JobEnrichment = z.object({
  opportunityType: OpportunityType,
  startSeason: z.string().nullable(),
  durationMonths: z.number().int().min(1).max(36).nullable(),
  coopTermLengths: z.array(z.number().int()),
  eligibleYears: z.array(EligibleYear),
  gradYearMin: z.number().int().nullable(),
  gradYearMax: z.number().int().nullable(),
  degreeReqs: z.array(z.object({ minClass: z.string().nullable(), subjects: z.array(z.string()) })),
  rightToWork: RightToWork,
  skills: z.array(z.string()),
  /** Requirements and eligibility in at most 120 words, sent to reranking instead of the full posting. */
  summary: z.string(),
});
export type JobEnrichment = z.infer<typeof JobEnrichment>;

export const MatchReasons = z.object({
  matched: z.array(z.string()),
  gaps: z.array(z.string()),
  why: z.string(),
  evidence: z.array(z.string()).default([]),
});
export type MatchReasons = z.infer<typeof MatchReasons>;

export const FormField = z.object({
  name: z.string(),
  label: z.string(),
  type: z.enum(["text", "textarea", "select", "multiselect", "checkbox", "radio", "file", "date", "unknown"]),
  required: z.boolean(),
  options: z.array(z.string()).optional(),
});

export const InspectRequest = z.object({ applyUrl: z.url() });
export const InspectResponse = z.object({ open: z.boolean(), atsType: AtsType, fields: z.array(FormField) });

export const ApplyRequest = z.object({
  applyUrl: z.url(),
  atsType: AtsType,
  answers: z.array(z.object({ field: z.string(), value: z.string(), confidence: z.number().min(0).max(1) })),
  files: z.object({ cvUrl: z.url(), coverLetterUrl: z.url().optional() }),
  screenshotUploadUrls: z.array(z.url()).max(10),
  dryRun: z.boolean(),
});
export const ApplyResponse = z.object({
  status: z.enum(["submitted", "needs_human", "failed"]),
  reason: z.string().optional(),
  screenshotKeys: z.array(z.string()),
  unansweredFields: z.array(z.string()),
});
export type ApplyRequest = z.infer<typeof ApplyRequest>;
export type ApplyResponse = z.infer<typeof ApplyResponse>;
