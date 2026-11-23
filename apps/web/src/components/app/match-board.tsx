"use client";
import { useMemo, useState } from "react";
import { cx, Heading, Input, Panel, Segmented, Select, Text } from "@/components/ui";
import type { MatchRow } from "@/lib/data";
import { kindOf } from "@/lib/kinds";
import { BoardRow, COLUMNS } from "./board-row";

const DAY = 86_400_000;
const VIEWS = [
  { id: "review", label: "To review", test: (m: MatchRow) => m.status === "not_applied" },
  { id: "saved", label: "Saved", test: (m: MatchRow) => m.saved && m.status !== "not_for_me" },
  { id: "applied", label: "Applied", test: (m: MatchRow) => m.status === "applied" },
  { id: "hidden", label: "Not for me", test: (m: MatchRow) => m.status === "not_for_me" },
] as const;
type ViewId = (typeof VIEWS)[number]["id"];
const EMPTY: Record<ViewId, { title: string; body: string }> = {
  review: {
    title: "Nothing new to review",
    body: "New roles that fit your CV appear here as soon as we find them.",
  },
  saved: { title: "Nothing saved yet", body: "Save a role and it stays here until it closes." },
  applied: { title: "No applications yet", body: "Set a role to Applied and it's tracked here." },
  hidden: { title: "Nothing hidden", body: "Roles you mark Not for me move here and stop being matched." },
};
const KINDS = [
  { value: "all", label: "All types" },
  { value: "internship", label: "Internships" },
  { value: "placement", label: "Placements" },
  { value: "spring-week", label: "Spring weeks" },
  { value: "graduate", label: "Grad schemes" },
] as const;
type Kind = (typeof KINDS)[number]["value"];
const SORTS = [
  { value: "fit", label: "Best fit" },
  { value: "closing", label: "Closing soonest" },
  { value: "newest", label: "Newest" },
] as const;
type Sort = (typeof SORTS)[number]["value"];
const time = (d: Date | null) => (d ? new Date(d).getTime() : null);
const opened = (m: MatchRow) => new Date(m.postedAt ?? m.firstSeenAt).getTime();
const sorters: Record<Sort, ((a: MatchRow, b: MatchRow) => number) | null> = {
  fit: null,
  closing: (a, b) =>
    (time(a.closesAt) ?? Number.POSITIVE_INFINITY) - (time(b.closesAt) ?? Number.POSITIVE_INFINITY),
  newest: (a, b) => opened(b) - opened(a),
};
export function MatchBoard({
  matches,
  pending,
  now,
}: {
  matches: MatchRow[];
  pending: number;
  /** Server time, so freshness matches between the server render and hydration. */
  now: number;
}) {
  const [view, setView] = useState<ViewId>("review");
  const [kind, setKind] = useState<Kind>("all");
  const [sort, setSort] = useState<Sort>("fit");
  const [query, setQuery] = useState("");
  const counts = useMemo(
    () =>
      Object.fromEntries(VIEWS.map((v) => [v.id, matches.filter(v.test).length])) as Record<ViewId, number>,
    [matches],
  );
  const kinds = KINDS.filter(
    (k) => k.value === "all" || matches.some((m) => kindOf(m.opportunityType) === k.value),
  );
  const viewTest = VIEWS.find((v) => v.id === view)?.test ?? (() => true);
  const q = query.trim().toLowerCase();
  const shown = matches.filter(
    (m) =>
      viewTest(m) &&
      (kind === "all" || kindOf(m.opportunityType) === kind) &&
      (!q || m.title.toLowerCase().includes(q) || m.company.toLowerCase().includes(q)),
  );
  const sorter = sorters[sort];
  if (sorter) shown.sort(sorter);
  const fresh = matches.filter((m) => now - new Date(m.firstSeenAt).getTime() < DAY).length;
  const viewLabels = VIEWS.map((v) => `${v.label} ${counts[v.id]}`);
  const header = "text-caption font-medium text-fg-subtle";
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="-mx-1 max-w-full overflow-x-auto px-1">
          <Segmented
            className="w-max"
            label="Show"
            options={viewLabels}
            value={viewLabels[VIEWS.findIndex((v) => v.id === view)] ?? ""}
            onChange={(label) => setView(VIEWS[viewLabels.indexOf(label)]?.id ?? "review")}
          />
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <Input
            type="search"
            shape="pill"
            icon="search"
            aria-label="Search roles or employers"
            placeholder="Search roles"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-w-0 flex-1 sm:w-64 sm:flex-none"
          />
          {kinds.length > 2 && <Select label="Type" value={kind} options={kinds} onChange={setKind} />}
          <Select label="Sort by" value={sort} options={SORTS} onChange={setSort} icon="list" />
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "role" : "roles"} shown
      </p>
      {shown.length === 0 ? (
        <Panel inset="lg">
          <Heading as="h2" size="heading">
            {q || kind !== "all" ? "No roles match that" : EMPTY[view].title}
          </Heading>
          <Text tone="subtle" className="mt-1" measure>
            {q || kind !== "all" ? "Try another search or type." : EMPTY[view].body}
          </Text>
        </Panel>
      ) : (
        <Panel>
          <div
            aria-hidden
            className="hidden grid-cols-12 gap-x-4 border-b border-line bg-surface-sunken px-5 py-2.5 xl:grid"
          >
            <span className={cx(header, COLUMNS.company)}>Employer</span>
            <span className={cx(header, COLUMNS.role)}>Role</span>
            <span className={cx(header, COLUMNS.opened)}>Opened</span>
            <span className={cx(header, COLUMNS.closes)}>Closes</span>
            <span className={cx(header, COLUMNS.actions)}>Status</span>
          </div>
          <ul>
            {shown.map((m) => (
              <BoardRow
                key={m.jobId}
                match={m}
                now={now}
                markNew={fresh < matches.length}
                awaitingReason={pending > 0 && m.status === "not_applied"}
              />
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
