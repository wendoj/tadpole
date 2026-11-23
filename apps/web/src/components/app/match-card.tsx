import Link from "next/link";
import { BrandBand } from "@/components/brand/brand-band";
import { buttonClasses, Heading, Icon, Meta, Text, TypeChip } from "@/components/ui";
import type { MatchRow } from "@/lib/data";
import { deadlineText, kindOf, typeLabel } from "@/lib/kinds";

export function applyHref(jobId: string) {
  return `/go/${encodeURIComponent(jobId)}`;
}

/** The one loud screen inside the app: the best match under an ultramarine band (M2 spec §2.4). */
export function FirstMatchCard({ match, total }: { match: MatchRow; total: number }) {
  const place = placeNames(match.locations, 1)[0];
  return (
    <article className="overflow-hidden rounded-card bg-surface-raised ring-1 ring-line">
      <BrandBand icon="sparkle" className="h-32 sm:h-40" />
      <div className="p-6 sm:p-10">
        <Meta tone="subtle" weight="regular" className="tabular-nums">
          Your closest fit, out of {total} open {total === 1 ? "role" : "roles"}
        </Meta>
        <Heading as="h1" size="headline" className="mt-3">
          {match.title}
        </Heading>
        <Text size="lead" tone="subtle" className="mt-2">
          {match.company}
          {place ? `, ${place}` : ""}
        </Text>
        <div className="mt-8 rounded-shell bg-surface-sunken p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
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
          <a
            href={applyHref(match.jobId)}
            target="_blank"
            rel="noreferrer"
            className={buttonClasses({ variant: "primary", size: "lg" })}
          >
            Apply on {match.company}
          </a>
          <Link href="/matches" className={buttonClasses({ size: "lg", icon: true })}>
            <Icon name="list" />
            See all {total} matches
          </Link>
        </div>
      </div>
    </article>
  );
}

/** "London, London, United Kingdom", "GB-London" and "London" are one place to a student. */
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
