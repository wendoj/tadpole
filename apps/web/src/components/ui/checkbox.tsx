"use client";
import { type ReactNode, useId } from "react";
import { cx } from "./cx";
import { Icon } from "./icon";

type CheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  description?: ReactNode;
  /** card: a bordered row that is one big target (BoardUI checkbox card). */
  look?: "plain" | "card";
  invalid?: boolean;
  className?: string;
};

export function Checkbox({
  checked,
  onChange,
  children,
  description,
  look = "plain",
  invalid = false,
  className,
}: CheckboxProps) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={cx(
        "group flex cursor-pointer items-start gap-3",
        look === "card" &&
          "rounded-panel border bg-surface-raised p-4 transition-colors duration-(--duration-micro) hover:bg-surface-sunken",
        look === "card" && (invalid ? "border-fg-fail" : checked ? "border-selected" : "border-line"),
        className,
      )}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        aria-invalid={invalid || undefined}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={cx(
          "mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-sm border transition-colors duration-(--duration-micro)",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus",
          checked ? "border-selected bg-selected text-fg-inverse" : "border-fg-faint bg-surface-raised",
          invalid && !checked && "border-fg-fail",
        )}
      >
        {checked && <Icon name="check" stroke={2.5} className="size-3" />}
      </span>
      <span className="min-w-0">
        <span className="block text-body font-medium text-fg">{children}</span>
        {description && <span className="mt-0.5 block text-label text-fg-subtle">{description}</span>}
      </span>
    </label>
  );
}
