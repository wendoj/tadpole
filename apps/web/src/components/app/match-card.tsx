import Image from "next/image";
import Link from "next/link";
import { Badge, buttonClasses, cx, Heading, Icon, Meta, Text, TypeChip } from "@/components/ui";
import type { MatchRow } from "@/lib/data";
import { deadlineText, kindOf, typeLabel } from "@/lib/kinds";

const DAY = 86_400_000;

function applyHref(jobId: string) {
  return `/go/${encodeURIComponent(jobId)}`;
}

/** The one loud screen inside the app: the best match on the landing page's pond (M2 spec §2.4). */
export function FirstMatchCard({ match, total }: { match: MatchRow; total: number }) {
  const place = placeNames(match.locations, 1)[0];
  return (
    <article className="on-brand relative isolate overflow-hidden rounded-card bg-surface-brand text-fg-on-brand">
      <Image
        src="/art/pond-dither.png"
        alt=""
        fill
        priority
        unoptimized
        className="art-pixel -z-10 object-cover object-bottom"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-surface-brand via-surface-brand/80 to-surface-brand/20" />
      <div className="p-6 sm:p-10">
        <Meta tone="on-brand" weight="regular">
          Your closest fit, out of {total} open {total === 1 ? "role" : "roles"}
        </Meta>
        <Heading as="h1" size="headline" tone="on-brand" className="mt-3">
          {match.title}
        </Heading>
        <Text size="lead" tone="on-brand" className="mt-2">
          {match.company}
          {place ? `, ${place}` : ""}
        </Text>
        <div className="mt-8 rounded-panel bg-surface-page p-5 text-fg ring-1 ring-surface-inverse/10">
          <div className="flex items-center justify-between gap-3">
            <TypeChip kind={kindOf(match.opportunityType)} label={typeLabel[match.opportunityType]} />
            {(match.closesAt || match.rolling) && (
              <span className="font-mono text-caption text-fg-subtle tabular-nums">
                {deadlineText(match.closesAt, match.rolling)}
              </span>
            )}
          </div>
          <Meta className="mt-4">Why you</Meta>
          <Text className="mt-1" aria-live="polite">
            {match.reasons?.why ??
              "Your CV is one of the closest fits for this role. The reason is on its way."}
          </Text>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/matches" className={buttonClasses({ variant: "light", size: "lg", icon: true })}>
            <Icon name="list" />
            See all {total} matches
          </Link>
          <a
            href={applyHref(match.jobId)}
            target="_blank"
            rel="noreferrer"
            className={buttonClasses({ variant: "go", size: "lg" })}
          >
            Apply on {match.company}
          </a>
        </div>
      </div>
    </article>
  );
}

/** "London, London, United Kingdom" and "London" are one place to a student. */
export function placeNames(locations: string[], max = 3): string[] {
  const seen = new Set<string>();
  for (const l of locations) {
    const city = l
      .split(/[,;(]/)[0]
      ?.trim()
      .replace(/^[A-Z]{2}-/, "");
    if (city) seen.add(city);
  }
  return [...seen].slice(0, max);
}

export function MatchItem({
  match,
  now,
  awaitingReason,
  children,
}: {
  match: MatchRow;
  /** One clock for the whole list, so freshness and "soon" agree between server and client. */
  now: number;
  awaitingReason: boolean;
  children?: React.ReactNode;
}) {
  const places = placeNames(match.locations);
  const fresh = now - new Date(match.firstSeenAt).getTime() < DAY;
  const soon = match.closesAt !== null && new Date(match.closesAt).getTime() - now < 3 * DAY;
  return (
    <li className="flex flex-col gap-4 border-b border-line px-4 py-5 last:border-b-0 sm:flex-row sm:gap-6 sm:px-5">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <TypeChip
            kind={kindOf(match.opportunityType)}
            fresh={fresh}
            label={typeLabel[match.opportunityType]}
          />
          {fresh && <Badge tone="brand">New</Badge>}
        </div>
        <Heading as="h3" size="heading" className="mt-2.5">
          {match.title}
        </Heading>
        <Meta tone="subtle" className="mt-0.5">
          {match.company}
          {places.length ? ` · ${places.join(", ")}` : ""}
        </Meta>
        {(match.reasons || awaitingReason) && (
          <Text
            tone={match.reasons ? "default" : "faint"}
            className={cx("mt-3", !match.reasons && "italic")}
            measure
          >
            {match.reasons?.why ?? "Working out why this fits you…"}
          </Text>
        )}
        {match.reasons && match.reasons.gaps.length > 0 && (
          <Meta tone="faint" weight="regular" className="mt-2">
            To strengthen: {match.reasons.gaps.join(", ")}
          </Meta>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 sm:w-48 sm:flex-col sm:items-end sm:justify-between">
        <div className="flex flex-col gap-0.5 sm:items-end">
          {match.llmScore !== null && (
            <span className="font-mono text-label text-fg tabular-nums">Fit {match.llmScore}</span>
          )}
          {(match.closesAt || match.rolling) && (
            <span
              className={cx("font-mono text-caption tabular-nums", soon ? "text-fg-warn" : "text-fg-subtle")}
            >
              {deadlineText(match.closesAt, match.rolling)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {children}
          <a
            href={applyHref(match.jobId)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Apply on ${match.company}'s site`}
            className={buttonClasses({ variant: "primary" })}
          >
            Apply
            <Icon name="arrow-right" />
          </a>
        </div>
      </div>
    </li>
  );
}
