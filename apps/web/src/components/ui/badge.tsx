import type { ReactNode } from "react";
import { cx } from "./cx";

type BadgeProps = {
  children: ReactNode;
  /** brand marks something new or waiting on the student; quiet is a plain count. */
  tone?: "quiet" | "brand";
  className?: string;
};

/** A small count next to a nav item or filter. */
export function Badge({ children, tone = "quiet", className }: BadgeProps) {
  return (
    <span
      className={cx(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-tag px-1.5 font-mono text-caption tabular-nums",
        tone === "brand"
          ? "bg-surface-raised text-fg-link ring-1 ring-line"
          : "bg-surface-sunken text-fg-subtle",
        className,
      )}
    >
      {children}
    </span>
  );
}
