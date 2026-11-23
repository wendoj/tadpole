import type { OpportunityKind } from "@/components/ui";

export function kindOf(opportunityType: string): OpportunityKind {
  switch (opportunityType) {
    case "summer_internship":
    case "off_cycle_internship":
      return "internship";
    case "placement":
      return "placement";
    case "spring_week":
      return "spring-week";
    case "graduate_scheme":
      return "graduate";
    default:
      return "other";
  }
}

export const typeLabel: Record<string, string> = {
  summer_internship: "Summer internship",
  off_cycle_internship: "Off-cycle internship",
  placement: "Placement",
  spring_week: "Spring week",
  graduate_scheme: "Graduate scheme",
  coop: "Co-op",
  apprenticeship: "Apprenticeship",
  other_early_careers: "Early careers",
};

const DAY = 86_400_000;
const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/London",
});

/** "Closes 28 Nov, in 16 days" or "Rolling, apply early". Tabular numerals are applied by the caller. */
export function deadlineText(closesAt: Date | null, rolling: boolean, now = new Date()): string {
  if (!closesAt) return rolling ? "Rolling, apply early" : "No closing date given";
  const days = Math.ceil((closesAt.getTime() - now.getTime()) / DAY);
  const when = days <= 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`;
  return `Closes ${dateFmt.format(closesAt)}, ${when}`;
}

const yearFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/London",
});
/** "3 Nov", with the year only when it isn't this year's. Tabular numerals are applied by the caller. */
export function shortDate(at: Date, now: number | Date = new Date()): string {
  const fmt = at.getUTCFullYear() === new Date(now).getUTCFullYear() ? dateFmt : yearFmt;
  return fmt.format(at);
}

const HOUR = 3_600_000;

export function opened(firstSeenAt: Date, now: number) {
  const hours = Math.max(1, Math.round((now - new Date(firstSeenAt).getTime()) / HOUR));
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

const atsNames: Record<string, string> = {
  greenhouse: "Greenhouse",
  lever: "Lever",
  ashby: "Ashby",
  smartrecruiters: "SmartRecruiters",
  workable: "Workable",
  workday: "Workday",
  custom: "Own careers site",
};
export function atsName(ats: string) {
  return atsNames[ats] ?? "Own careers site";
}

/** "12 min ago", or null when the last crawl is older than a day, so the page never claims freshness it lacks. */
export function updatedAgo(at: Date | null, now: number) {
  if (!at) return null;
  const minutes = Math.max(1, Math.round((now - new Date(at).getTime()) / 60_000));
  if (minutes >= 24 * 60) return null;
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
}

/** The student's own state for a role. Applied and not-for-me roles stay on the board as a record. */
export const TRACK_STATUSES = ["not_applied", "applied", "not_for_me"] as const;
export type TrackStatus = (typeof TRACK_STATUSES)[number];
export const trackLabel: Record<TrackStatus, string> = {
  not_applied: "Not applied",
  applied: "Applied",
  not_for_me: "Not for me",
};
