import type { ReactNode } from "react";
import { cx } from "./cx";
import { Icon } from "./icon";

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
/** A quiet badge that opens and closes a detail, with a chevron that turns (the fit tag on the board). */
export function BadgeToggle({
  children,
  open,
  controls,
  label,
  onToggle,
}: {
  children: ReactNode;
  open: boolean;
  /** The id of the element it shows and hides. */
  controls: string;
  /** What opening it shows, for screen readers, such as "why this fits you". */
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
      className="inline-flex h-5 items-center gap-1 rounded-tag bg-surface-sunken px-1.5 font-mono text-caption text-fg tabular-nums transition-colors duration-(--duration-micro) hover:bg-hover"
    >
      {children}
      <Icon
        name="chevron-down"
        className={cx("size-3 transition-transform duration-(--duration-micro)", open && "rotate-180")}
      />
      <span className="sr-only">
        {open ? "Hide" : "Show"} {label}
      </span>
    </button>
  );
}
