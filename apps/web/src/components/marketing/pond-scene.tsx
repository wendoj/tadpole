"use client";
import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/ui";
import { deadlineText } from "@/lib/kinds";
import { clockLabel, Pond } from "./pond";

type Deadline = { title: string; company: string; closesAt: string };

/**
 * The pond plus its clock chip. The chip's text is a real crawled UK deadline, labelled as
 * such, or the chip is hidden (no-invention rule). The clock only marks the time of day.
 */
export function PondScene() {
  const [time, setTime] = useState(clockLabel(0));
  const [deadline, setDeadline] = useState<Deadline | null>(null);
  const onTime = useCallback((t: number) => setTime(clockLabel(t)), []);

  useEffect(() => {
    let alive = true;
    fetch("/api/next-deadline")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { deadline: Deadline | null } | null) => alive && setDeadline(d?.deadline ?? null))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      <Pond onTime={onTime} />
      {deadline && (
        <p className="fixed right-4 bottom-4 z-20 flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full bg-surface-inverse px-3 py-1.5 text-caption text-fg-inverse tabular-nums sm:max-w-md">
          <span aria-hidden className="flex shrink-0 items-center gap-1 font-medium">
            <Icon name="clock" />
            {time}
          </span>
          <span className="truncate">
            Next UK deadline we've found: {deadline.title} at {deadline.company},{" "}
            {deadlineText(new Date(deadline.closesAt), false).replace(/^Closes /, "closes ")}
          </span>
        </p>
      )}
    </>
  );
}
