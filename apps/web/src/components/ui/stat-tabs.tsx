"use client";
import { cx } from "./cx";

type StatTabsProps<T extends string> = {
  /** The group's accessible name, rendered as a visually hidden legend. */
  label: string;
  options: readonly { id: T; label: string; count: number }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/**
 * Counts that double as the view switch: one figure per option over a label (after BoardUI's
 * stat cards). Use it where each number is also a way into the list it counts.
 */
export function StatTabs<T extends string>({ label, options, value, onChange, className }: StatTabsProps<T>) {
  return (
    <fieldset
      className={cx(
        "grid grid-cols-2 gap-px overflow-hidden rounded-shell border border-line bg-line sm:grid-cols-4",
        className,
      )}
    >
      <legend className="sr-only">{label}</legend>
      {options.map((o) => {
        const selected = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(o.id)}
            className={cx(
              "flex flex-col items-start gap-1 px-4 py-3 text-left transition-colors duration-(--duration-micro)",
              selected ? "bg-surface-raised" : "bg-surface-sunken hover:bg-surface-raised",
            )}
          >
            <span className={cx("text-label font-medium", selected ? "text-fg" : "text-fg-subtle")}>
              {o.label}
            </span>
            <span className="flex items-center gap-2">
              <span className="font-mono text-heading text-fg tabular-nums">{o.count}</span>
              {selected && <span className="size-1.5 rounded-full bg-focus" aria-hidden />}
            </span>
          </button>
        );
      })}
    </fieldset>
  );
}
