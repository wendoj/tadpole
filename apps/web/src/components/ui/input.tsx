import type { ComponentProps } from "react";
import { cx } from "./cx";
import { Icon, type IconName } from "./icon";

type InputProps = Omit<ComponentProps<"input">, "className" | "size"> & {
  invalid?: boolean;
  /** pill: fully round, for a field stacked with pill buttons (the sign-in form). */
  shape?: "field" | "pill";
  /** A glyph inside the start of the field, such as search. */
  icon?: IconName;
  className?: string;
};
/** A one-line text field at control height, matching the md button. */
export function Input({ invalid = false, shape = "field", icon, className, ...props }: InputProps) {
  const field = (
    <input
      {...props}
      aria-invalid={invalid || undefined}
      className={cx(
        "h-9 min-w-0 border bg-surface-raised text-body text-fg placeholder:text-fg-faint",
        "transition-colors duration-(--duration-micro) hover:border-fg-faint focus-visible:border-focus",
        shape === "pill" ? "rounded-full pr-4" : "rounded-panel pr-3",
        icon ? "pl-9" : shape === "pill" ? "pl-4" : "pl-3",
        invalid ? "border-fg-fail" : "border-line",
        icon ? "w-full" : className,
      )}
    />
  );
  if (!icon) return field;
  return (
    <span className={cx("relative flex items-center", className)}>
      <Icon name={icon} className="pointer-events-none absolute left-3.5 text-fg-faint" />
      {field}
    </span>
  );
}
