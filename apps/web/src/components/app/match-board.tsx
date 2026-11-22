"use client";
import { useMemo, useState } from "react";
import { cx, Heading, Meta, Panel, Segmented, StatTabs, Text, TypeSwatch } from "@/components/ui";
import type { MatchRow } from "@/lib/data";
import { kindOf } from "@/lib/kinds";
import { AlertsToggle, SaveButton } from "./match-actions";
import { MatchItem, placeNames } from "./match-card";

const DAY = 86_400_000;

const VIEWS = [
  { id: "all", label: "All matches", test: () => true },
  {
    id: "new",
    label: "New today",
    test: (m: MatchRow, now: number) => now - new Date(m.firstSeenAt).getTime() < DAY,
  },
  {
    id: "closing",
    label: "Closing in 7 days",
    test: (m: MatchRow, now: number) => m.closesAt !== null && new Date(m.closesAt).getTime() - now < 7 * DAY,
  },
  { id: "saved", label: "Saved", test: (m: MatchRow) => m.saved },
] as const;
type ViewId = (typeof VIEWS)[number]["id"];

const KINDS = [
  { label: "All types", kind: null },
  { label: "Internships", kind: "internship" },
  { label: "Placements", kind: "placement" },
  { label: "Spring weeks", kind: "spring-week" },
  { label: "Grad schemes", kind: "graduate" },
] as const;
type KindLabel = (typeof KINDS)[number]["label"];

const dayFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/London",
});

/** Every deadline on one axis, from today to the last close date (DESIGN.md, time ruler). */
function DeadlineRuler({ matches, now }: { matches: MatchRow[]; now: number }) {
  const closing = matches
    .filter((m) => m.closesAt && new Date(m.closesAt).getTime() > now)
    .sort((a, b) => new Date(a.closesAt as Date).getTime() - new Date(b.closesAt as Date).getTime())
    .slice(0, 6);
  if (closing.length === 0) return null;
  const end = new Date(closing[closing.length - 1]?.closesAt as Date).getTime();
  const span = Math.max(end - now, DAY);
  return (
    <Panel as="section" inset="md">
      <div className="flex items-baseline justify-between gap-3">
        <Heading as="h2" size="heading">
          Closing soonest
        </Heading>
        <Meta tone="faint" weight="regular" className="font-mono tabular-nums">
          Today → {dayFmt.format(end)}
        </Meta>
      </div>
      <ul className="mt-4 flex flex-col gap-3.5">
        {closing.map((m) => {
          const at = new Date(m.closesAt as Date).getTime();
          const days = Math.ceil((at - now) / DAY);
          return (
            <li key={m.jobId}>
              <div className="flex items-baseline justify-between gap-3">
                <Text size="body-sm" weight="medium" className="min-w-0 truncate">
                  {m.company}
                  <span className="font-normal text-fg-subtle"> · {m.title}</span>
                </Text>
                <span
                  className={cx(
                    "shrink-0 font-mono text-caption tabular-nums",
                    days <= 3 ? "text-fg-warn" : "text-fg-subtle",
                  )}
                >
                  {dayFmt.format(at)}
                </span>
              </div>
              <div className="mt-1.5 flex rounded-full bg-surface-sunken">
                <div className="flex" style={{ width: `${Math.max(4, ((at - now) / span) * 100)}%` }}>
                  <TypeSwatch kind={kindOf(m.opportunityType)} shape="bar" decorative className="w-full" />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

export function MatchBoard({
  matches,
  pending,
  now,
  alerts,
}: {
  matches: MatchRow[];
  pending: number;
  /** Server time, so the counts match between the server render and hydration. */
  now: number;
  alerts: boolean;
}) {
  const [view, setView] = useState<ViewId>("all");
  const [kindLabel, setKindLabel] = useState<KindLabel>("All types");

  const counts = useMemo(
    () =>
      Object.fromEntries(VIEWS.map((v) => [v.id, matches.filter((m) => v.test(m, now)).length])) as Record<
        ViewId,
        number
      >,
    [matches, now],
  );
  const kinds = KINDS.filter(
    (k) => k.kind === null || matches.some((m) => kindOf(m.opportunityType) === k.kind),
  );
  const kind = KINDS.find((k) => k.label === kindLabel)?.kind ?? null;
  const viewTest = VIEWS.find((v) => v.id === view)?.test ?? (() => true);
  const shown = matches.filter(
    (m) => viewTest(m, now) && (kind === null || kindOf(m.opportunityType) === kind),
  );

  return (
    <div className="flex flex-col gap-6">
      <StatTabs
        label="Show"
        options={VIEWS.map((v) => ({ id: v.id, label: v.label, count: counts[v.id] }))}
        value={view}
        onChange={setView}
      />
      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "role" : "roles"} shown
      </p>
      <div className="grid gap-6 xl:grid-cols-3 xl:items-start">
        <div className="flex min-w-0 flex-col gap-4 xl:col-span-2">
          {kinds.length > 2 && (
            <Segmented
              label="Filter by type"
              look="chips"
              options={kinds.map((k) => k.label)}
              value={kindLabel}
              onChange={setKindLabel}
            />
          )}
          {shown.length === 0 ? (
            <Panel inset="lg">
              <Heading as="h2" size="heading">
                {view === "saved" ? "Nothing saved yet" : "Nothing here right now"}
              </Heading>
              <Text tone="subtle" className="mt-1" measure>
                {view === "saved"
                  ? "Save a role and it stays here, with its deadline, until it closes."
                  : "Try another view or type. New roles appear here as soon as we find them."}
              </Text>
            </Panel>
          ) : (
            <Panel>
              <ul>
                {shown.map((m, i) => (
                  <MatchItem
                    key={m.jobId}
                    match={m}
                    now={now}
                    markNew={counts.new < matches.length}
                    awaitingReason={i < 20 && pending > 0}
                  >
                    <SaveButton jobId={m.jobId} saved={m.saved} />
                  </MatchItem>
                ))}
              </ul>
            </Panel>
          )}
        </div>
        <aside className="flex flex-col gap-4 xl:sticky xl:top-6">
          <Panel inset="md">
            <AlertsToggle on={alerts} />
          </Panel>
          <DeadlineRuler matches={matches} now={now} />
          <Panel inset="md">
            <Heading as="h2" size="heading">
              Where these come from
            </Heading>
            <Text size="body-sm" tone="subtle" className="mt-1">
              Employers' own job boards, checked several times a day. We cover tech, quant and some finance
              today. Banks and the Big 4 come next.
            </Text>
            <Meta tone="faint" weight="regular" className="mt-3">
              {employerLine(matches)}
            </Meta>
          </Panel>
        </aside>
      </div>
    </div>
  );
}

function employerLine(matches: MatchRow[]) {
  const employers = new Set(matches.map((m) => m.company)).size;
  const tally = new Map<string, number>();
  for (const m of matches) for (const c of placeNames(m.locations)) tally.set(c, (tally.get(c) ?? 0) + 1);
  const city = [...tally.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  return `${employers} ${employers === 1 ? "employer" : "employers"} in your matches${city ? `, most in ${city}` : ""}.`;
}
