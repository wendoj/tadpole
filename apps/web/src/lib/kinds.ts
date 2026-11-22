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

const HOUR = 3_600_000;

export function opened(firstSeenAt: Date, now: number) {
  const hours = Math.max(1, Math.round((now - new Date(firstSeenAt).getTime()) / HOUR));
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}
