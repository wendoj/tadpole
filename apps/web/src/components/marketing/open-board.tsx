"use client";
import { useState } from "react";
import { placeNames } from "@/components/app/match-card";
import { cx, Icon, Meta, Segmented, TypeChip } from "@/components/ui";
import type { BoardRow } from "@/lib/board";
import { deadlineText, kindOf, typeLabel } from "@/lib/kinds";

const HOUR = 3_600_000;
const SHOWN = 8;

function opened(firstSeenAt: Date, now: number) {
  const hours = Math.max(1, Math.round((now - new Date(firstSeenAt).getTime()) / HOUR));
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

/**
 * The landing page's live tracker: real open roles, newest first, with the "why you" column locked
 * until the visitor drops a CV (after Trackr's tracker tables and Simplify's "added today" board).
 */
export function OpenBoard({
  rows,
  byType,
  total,
  now,
}: {
  rows: BoardRow[];
  byType: Record<string, number>;
  total: number;
  now: number;
}) {
  const types = Object.entries(byType)
    .filter(([type]) => typeLabel[type])
    .sort((a, b) => b[1] - a[1]);
  const options = [`All ${total}`, ...types.map(([type, n]) => `${typeLabel[type]} ${n}`)];
  const [choice, setChoice] = useState(options[0] ?? "");
  const type = types[options.indexOf(choice) - 1]?.[0];
  const shown = rows.filter((r) => !type || r.opportunityType === type).slice(0, SHOWN);

  return (
    <div>
      {types.length > 1 && (
        <Segmented
          label="Filter by type"
          look="chips"
          options={options}
          value={choice}
          onChange={setChoice}
        />
      )}
      <div className="mt-5 overflow-hidden rounded-shell border border-line bg-surface-raised">
        <div className="hidden grid-cols-12 gap-4 border-b border-line bg-surface-sunken px-5 py-2.5 md:grid">
          <Meta tone="subtle" className="col-span-5">
            Role
          </Meta>
          <Meta tone="subtle" className="col-span-2">
            Type
          </Meta>
          <Meta tone="subtle" className="col-span-2">
            Closes
          </Meta>
          <Meta tone="subtle" className="col-span-3">
            Why you
          </Meta>
        </div>
        <ul aria-live="polite">
          {shown.map((r) => {
            const place = placeNames(r.locations, 2).join(", ");
            return (
              <li
                key={r.id}
                className="grid grid-cols-1 gap-2 border-b border-line px-5 py-4 last:border-b-0 md:grid-cols-12 md:items-center md:gap-4"
              >
                <div className="min-w-0 md:col-span-5">
                  <p className="text-body font-medium text-fg md:truncate">{r.title}</p>
                  <p className="truncate text-label text-fg-subtle">
                    {r.company}
                    {place ? ` · ${place}` : ""}
                    <span className="font-mono text-caption text-fg-subtle">
                      {" "}
                      · opened {opened(r.firstSeenAt, now)}
                    </span>
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 md:contents">
                  <div className="md:col-span-2">
                    <TypeChip kind={kindOf(r.opportunityType)} label={typeLabel[r.opportunityType]} />
                  </div>
                  <p className="font-mono text-caption text-fg-subtle tabular-nums md:col-span-2">
                    {r.closesAt || r.rolling
                      ? deadlineText(r.closesAt, r.rolling, new Date(now))
                      : "No date given"}
                  </p>
                </div>
                <a
                  href="#start"
                  className={cx(
                    "hidden items-center gap-2 text-label font-medium text-fg-subtle decoration-transparent hover:text-fg hover:decoration-current md:col-span-3 md:flex",
                  )}
                >
                  <Icon name="lock" className="shrink-0" />
                  Drop your CV to see
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
