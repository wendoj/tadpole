"use client";
import { useId, useState } from "react";
import { Badge, BadgeToggle, buttonClasses, cx, Icon, Text } from "@/components/ui";
import type { MatchRow } from "@/lib/data";
import { shortDate, typeLabel } from "@/lib/kinds";
import { CompanyLogo } from "./company-logo";
import { SaveButton, StatusSelect } from "./match-actions";
import { applyHref, placeNames } from "./match-card";

const DAY = 86_400_000;
/** The board's columns from xl up. Below xl each row stacks, so the header is hidden there. */
export const COLUMNS = {
  company: "xl:col-span-2",
  role: "xl:col-span-4",
  opened: "xl:col-span-1",
  closes: "xl:col-span-1",
  actions: "xl:col-span-4",
} as const;
/**
 * One role on the board, after AIApply's job list and Trackr's tracker. The fit tag opens the
 * reason under the row, so the reason is read whole instead of clipped. Below xl the row stacks,
 * and the dates carry their own words because there is no header.
 */
export function BoardRow({
  match,
  now,
  markNew,
  awaitingReason,
}: {
  match: MatchRow;
  /** One clock for the whole list, so freshness and "soon" agree between server and client. */
  now: number;
  /** Off when every role in the list is new, where the badge would tell the student nothing. */
  markNew: boolean;
  awaitingReason: boolean;
}) {
  const whyId = useId();
  const [open, setOpen] = useState(false);
  const places = placeNames(match.locations, 2);
  const opened = new Date(match.postedAt ?? match.firstSeenAt);
  const fresh = now - new Date(match.firstSeenAt).getTime() < DAY;
  const closes = match.closesAt ? new Date(match.closesAt) : null;
  const soon = closes !== null && closes.getTime() - now < 3 * DAY;
  const closesText = closes ? shortDate(closes, now) : match.rolling ? "Rolling" : null;
  const meta = [typeLabel[match.opportunityType], ...places].filter(Boolean).join(" · ");
  return (
    <li className="border-b border-line last:border-b-0">
      <div className="grid grid-cols-6 items-center gap-x-4 gap-y-2 px-4 py-3.5 sm:px-5 xl:grid-cols-12">
        <div className={cx("col-span-6 flex min-w-0 items-center gap-3", COLUMNS.company)}>
          <CompanyLogo companyId={match.companyId} name={match.company} hasLogo={match.hasLogo} />
          <span className="min-w-0 text-label font-medium text-fg">{match.company}</span>
        </div>
        <div className={cx("col-span-6 min-w-0", COLUMNS.role)}>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-body font-medium text-fg">{match.title}</span>
            {fresh && markNew && <Badge tone="brand">New</Badge>}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-label text-fg-subtle">
            {meta}
            {match.reasons ? (
              <BadgeToggle
                open={open}
                controls={whyId}
                label="why this fits you"
                onToggle={() => setOpen((o) => !o)}
              >
                Fit {match.llmScore}
              </BadgeToggle>
            ) : (
              awaitingReason && <span className="italic text-fg-faint">Working out the fit…</span>
            )}
          </p>
        </div>
        <p className={cx("col-span-3 font-mono text-caption text-fg-subtle tabular-nums", COLUMNS.opened)}>
          <span className="xl:sr-only">Opened </span>
          {shortDate(opened, now)}
        </p>
        <p
          className={cx(
            "col-span-3 font-mono text-caption tabular-nums",
            soon ? "text-fg-warn" : "text-fg-subtle",
            !closesText && "hidden xl:block",
            COLUMNS.closes,
          )}
        >
          {closesText && (
            <>
              {closes && <span className="xl:sr-only">Closes </span>}
              {closesText}
            </>
          )}
        </p>
        <div className={cx("col-span-6 flex items-center gap-2", COLUMNS.actions)}>
          <StatusSelect jobId={match.jobId} status={match.status} />
          <SaveButton jobId={match.jobId} saved={match.saved} />
          <a
            href={applyHref(match.jobId)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Apply on ${match.company}'s site`}
            className={buttonClasses({ variant: "primary", className: "ml-auto" })}
          >
            Apply
            <Icon name="external" />
          </a>
        </div>
      </div>
      {match.reasons && (
        <div id={whyId} hidden={!open} className="px-4 pb-4 sm:px-5 xl:grid xl:grid-cols-12 xl:gap-x-4">
          <div className="rounded-panel bg-surface-sunken p-3 xl:col-span-6 xl:col-start-3">
            <Text size="body-sm">{match.reasons.why}</Text>
            {match.reasons.gaps.length > 0 && (
              <Text size="body-sm" tone="subtle" className="mt-1">
                To strengthen: {match.reasons.gaps.join(", ")}
              </Text>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
