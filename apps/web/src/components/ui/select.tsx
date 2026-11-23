"use client";
import { cx } from "./cx";
import { Icon, type IconName } from "./icon";

type SelectProps<T extends string> = {
  /** The accessible name. Shown only to screen readers; the selected option is the visible label. */
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  /** A glyph before the value, so a status reads as glyph plus word (DESIGN.md, status). */
  icon?: IconName;
  tone?: "default" | "ok" | "subtle";
  pending?: boolean;
  className?: string;
};
const toneClass = { default: "text-fg", ok: "text-fg-ok", subtle: "text-fg-subtle" } as const;
/** A native select in the pill shape the buttons use, with a Lucide chevron. */
export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  icon,
  tone = "default",
  pending = false,
  className,
}: SelectProps<T>) {
  return (
    <span
      className={cx(
        "relative inline-flex h-9 shrink-0 items-center rounded-full border border-line bg-surface-raised",
        "transition-colors duration-(--duration-micro) hover:border-fg-faint has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus",
        pending && "opacity-60",
        toneClass[tone],
        className,
      )}
    >
      {icon && <Icon name={icon} className="pointer-events-none absolute left-3" />}
      <select
        aria-label={label}
        value={value}
        disabled={pending}
        aria-busy={pending || undefined}
        onChange={(e) => onChange(e.target.value as T)}
        className={cx(
          "h-full w-full cursor-pointer appearance-none rounded-full bg-transparent pr-8 text-label font-medium outline-none",
          icon ? "pl-8" : "pl-3.5",
        )}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon name="chevron-down" className="pointer-events-none absolute right-3 text-fg-subtle" />
    </span>
  );
}
