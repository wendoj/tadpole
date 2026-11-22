"use client";

import { cx } from "./cx";

type SegmentedProps<T extends string> = {
  /** The group's accessible name, rendered as a visually hidden legend. */
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  /** switch: one shell pill with a raised selected segment (the mode switch). chips: separate pills (filters). */
  look?: "switch" | "chips";
  className?: string;
};

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  look = "switch",
  className,
}: SegmentedProps<T>) {
  return (
    <fieldset
      className={cx(
        "flex flex-wrap items-center",
        look === "switch" ? "h-8 rounded-panel bg-surface-sunken p-[3px]" : "gap-1.5",
        className,
      )}
    >
      <legend className="sr-only">{label}</legend>
      {options.map((option) => {
        const selected = option === value;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option)}
            className={cx(
              // A tab switch is high-frequency: colour changes only, no press scale (better-ui).
              "flex items-center gap-1.5 rounded-tag px-3 text-label font-medium",
              "transition-colors duration-(--duration-micro)",
              look === "switch"
                ? cx("h-full", selected ? "bg-surface-raised text-fg" : "text-fg-subtle hover:text-fg")
                : cx(
                    "h-8",
                    selected
                      ? "bg-surface-inverse text-fg-inverse"
                      : "border border-line bg-surface-raised text-fg hover:bg-surface-sunken",
                  ),
            )}
          >
            {look === "switch" && selected && (
              <span className="size-1.5 rounded-full bg-selected" aria-hidden />
            )}
            {option}
          </button>
        );
      })}
    </fieldset>
  );
}
