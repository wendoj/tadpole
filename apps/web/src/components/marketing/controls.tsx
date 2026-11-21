"use client";

import { useState } from "react";
import { Segmented } from "@/components/ui";

const modes = ["Scan", "Assist"] as const;
const filters = ["All", "Internships", "Placements", "Spring weeks", "Grad schemes"] as const;

export function ModeSwitch() {
  const [mode, setMode] = useState<(typeof modes)[number]>("Assist");
  return <Segmented label="Mode" options={modes} value={mode} onChange={setMode} className="ml-auto" />;
}

export function MatchFilters() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  return (
    <Segmented
      label="Filter by type"
      look="chips"
      options={filters}
      value={filter}
      onChange={setFilter}
      className="mt-4"
    />
  );
}
