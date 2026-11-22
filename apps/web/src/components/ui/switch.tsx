"use client";
import { cx } from "./cx";

type SwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Visible label, also the switch's accessible name. */
  label: string;
  description?: string;
  pending?: boolean;
  className?: string;
};

/** An on/off setting that applies straight away (BoardUI switch, restyled). */
export function Switch({ checked, onChange, label, description, pending = false, className }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-busy={pending || undefined}
      onClick={() => !pending && onChange(!checked)}
      className={cx("group flex w-full items-start justify-between gap-4 text-left", className)}
    >
      <span className="min-w-0">
        <span className="block text-label font-medium text-fg">{label}</span>
        {description && <span className="mt-0.5 block text-caption text-fg-subtle">{description}</span>}
      </span>
      <span
        aria-hidden
        className={cx(
          "relative mt-0.5 flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors duration-(--duration-micro)",
          checked ? "bg-selected" : "bg-line group-hover:bg-fg-faint",
          pending && "opacity-60",
        )}
      >
        <span
          className={cx(
            "size-4 rounded-full bg-surface-raised transition-transform duration-(--duration-micro) ease-(--ease-swap)",
            checked && "translate-x-4",
          )}
        />
      </span>
    </button>
  );
}
