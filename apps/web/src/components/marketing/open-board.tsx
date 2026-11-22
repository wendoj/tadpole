"use client";
import { useState } from "react";
import { placeNames } from "@/components/app/match-card";
import { Meta, Segmented } from "@/components/ui";
import type { BoardRow } from "@/lib/board";
import { deadlineText, opened, typeLabel } from "@/lib/kinds";

const SHOWN = 8;
/**
 * The landing page's live tracker: real open roles, newest first, filterable by type.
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
          <Meta tone="subtle" className="col-span-6">
            Role
          </Meta>
          <Meta tone="subtle" className="col-span-2">
            Type
          </Meta>
          <Meta tone="subtle" className="col-span-3">
            Closes
          </Meta>
          <Meta tone="subtle" className="col-span-1 text-right">
            Opened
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
                <div className="min-w-0 md:col-span-6">
                  <p className="text-body font-medium text-fg md:truncate">{r.title}</p>
                  <p className="truncate text-label text-fg-subtle">
                    {r.company}
                    {place ? ` · ${place}` : ""}
                  </p>
                </div>
                <p className="text-label text-fg-subtle md:col-span-2">{typeLabel[r.opportunityType]}</p>
                <p className="font-mono text-caption text-fg-subtle tabular-nums md:col-span-3">
                  {r.closesAt || r.rolling
                    ? deadlineText(r.closesAt, r.rolling, new Date(now))
                    : "No date given"}
                </p>
                <p className="hidden text-right font-mono text-caption text-fg-faint tabular-nums md:col-span-1 md:block">
                  {opened(r.firstSeenAt, now)}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
