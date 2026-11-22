import Link from "next/link";
import { buttonClasses, cx, Heading, Meta, Text, TypeChip } from "@/components/ui";
import type { MatchRow } from "@/lib/data";
import { deadlineText, kindOf, typeLabel } from "@/lib/kinds";

const DAY = 86_400_000;

/** The one loud screen inside the app: the best match as a statement card (M2 spec §2.4). */
export function FirstMatchCard({ match }: { match: MatchRow }) {
  return (
    <article className="on-brand rounded-card bg-surface-brand p-6 text-fg-on-brand sm:p-10">
      <TypeChip kind={kindOf(match.opportunityType)} label={typeLabel[match.opportunityType]} />
      <Heading as="h1" size="headline" tone="on-brand" className="mt-4">
        {match.title}
      </Heading>
      <Text size="lead" tone="on-brand-subtle" className="mt-1">
        {match.company}
        {placeNames(match.locations, 1)[0] ? `, ${placeNames(match.locations, 1)[0]}` : ""}
      </Text>
      <div className="mt-6 rounded-panel bg-surface-page p-4 text-fg">
        <Meta>Why you</Meta>
        <Text className="mt-1" aria-live="polite">
          {match.reasons?.why ??
            "Your CV is one of the closest fits for this role. The reason is on its way."}
        </Text>
      </div>
      {(match.closesAt || match.rolling) && (
        <Text tone="on-brand-subtle" numeric className="mt-4">
          {deadlineText(match.closesAt, match.rolling)}
        </Text>
      )}
      <Link href="/matches" className={buttonClasses({ variant: "go", size: "lg", className: "mt-8" })}>
        See all matches
      </Link>
    </article>
  );
}

/** "London, London, United Kingdom" and "London" are one place to a student. */
export function placeNames(locations: string[], max = 3): string[] {
  const seen = new Set<string>();
  for (const l of locations) {
    const city = l.split(/[,;(]/)[0]?.trim();
    if (city) seen.add(city);
  }
  return [...seen].slice(0, max);
}

export function MatchItem({
  match,
  awaitingReason,
  children,
}: {
  match: MatchRow;
  awaitingReason: boolean;
  children?: React.ReactNode;
}) {
  const fresh = Date.now() - new Date(match.firstSeenAt).getTime() < DAY;
  return (
    <li className="flex flex-col gap-2 border-b border-line px-4 py-4 last:border-b-0 sm:px-5">
      <div className="flex flex-wrap items-center gap-2">
        <TypeChip
          kind={kindOf(match.opportunityType)}
          fresh={fresh}
          label={typeLabel[match.opportunityType]}
        />
        {match.llmScore !== null && (
          <Meta tone="subtle" className="tabular-nums">
            Fit {match.llmScore}
          </Meta>
        )}
        {(match.closesAt || match.rolling) && (
          <Meta tone="faint" className="ml-auto tabular-nums">
            {deadlineText(match.closesAt, match.rolling)}
          </Meta>
        )}
      </div>
      <Heading as="h3" size="heading">
        {match.title}
      </Heading>
      <Meta tone="subtle">
        {match.company}
        {placeNames(match.locations).length ? ` · ${placeNames(match.locations).join(", ")}` : ""}
      </Meta>
      {(match.reasons || awaitingReason) && (
        <Text tone={match.reasons ? "default" : "faint"} className={cx(!match.reasons && "italic")}>
          {match.reasons?.why ?? "Working out why this fits you…"}
        </Text>
      )}
      {match.reasons && match.reasons.gaps.length > 0 && (
        <Meta tone="faint">To strengthen: {match.reasons.gaps.join(", ")}</Meta>
      )}
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <a
          href={`/go/${encodeURIComponent(match.jobId)}`}
          target="_blank"
          rel="noreferrer"
          className={buttonClasses({ variant: "primary" })}
        >
          Apply on {match.company}
        </a>
        {children}
      </div>
    </li>
  );
}
