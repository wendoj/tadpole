"use client";

import { useState } from "react";
import { Badge, Checkbox, Input, Segmented, StatTabs, Switch } from "@/components/ui";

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

const views = [
  { id: "all", label: "All matches", count: 49 },
  { id: "new", label: "New today", count: 6 },
  { id: "closing", label: "Closing in 7 days", count: 3 },
  { id: "saved", label: "Saved", count: 0 },
] as const;

/** Stateful demos of the form controls for the components showcase. */
export function ControlDemos() {
  const [on, setOn] = useState(true);
  const [adult, setAdult] = useState(false);
  const [view, setView] = useState<(typeof views)[number]["id"]>("all");
  return (
    <div className="flex flex-col gap-4">
      <StatTabs label="Show" options={views} value={view} onChange={setView} />
      <div className="grid gap-4 md:grid-cols-2">
        <Switch
          checked={on}
          onChange={setOn}
          label="Email me new matches"
          description="Applies straight away."
        />
        <Switch checked={false} onChange={() => {}} pending label="Pending switch" />
        <Checkbox checked={adult} onChange={setAdult} description="Plain look.">
          I'm 18 or over
        </Checkbox>
        <Checkbox look="card" checked={adult} onChange={setAdult} description="Card look, one big target.">
          I'm 18 or over
        </Checkbox>
        <Checkbox look="card" invalid checked={false} onChange={() => {}} description="Invalid.">
          I'm 18 or over
        </Checkbox>
        <div className="flex flex-col gap-2">
          <Input placeholder="you@university.ac.uk" aria-label="Email" />
          <Input invalid defaultValue="not-an-email" aria-label="Invalid email" />
        </div>
      </div>
      <div className="flex gap-2">
        <Badge>49</Badge>
        <Badge tone="brand">New</Badge>
      </div>
    </div>
  );
}
