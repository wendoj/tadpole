import type { ComponentProps } from "react";
import { cx } from "./cx";

type InputProps = Omit<ComponentProps<"input">, "className" | "size"> & {
  invalid?: boolean;
  className?: string;
};

/** A one-line text field at control height, matching the md button. */
export function Input({ invalid = false, className, ...props }: InputProps) {
  return (
    <input
      {...props}
      aria-invalid={invalid || undefined}
      className={cx(
        "h-9 min-w-0 rounded-panel border bg-surface-raised px-3 text-body text-fg placeholder:text-fg-faint",
        "transition-colors duration-(--duration-micro) hover:border-fg-faint focus-visible:border-focus",
        invalid ? "border-fg-fail" : "border-line",
        className,
      )}
    />
  );
}
