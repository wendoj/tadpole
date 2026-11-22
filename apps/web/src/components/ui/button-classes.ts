import { cx } from "./cx";

export type ButtonVariant =
  | "go"
  | "light"
  | "primary"
  | "confirm"
  | "secondary"
  | "ghost"
  | "danger"
  | "secondary-on-brand";
export type ButtonSize = "md" | "lg";

const variantClass: Record<ButtonVariant, string> = {
  go: "bg-action-go text-fg-inverse hover:bg-action-go-hover font-medium",
  light: "bg-action-light text-fg hover:bg-action-light-hover font-medium",
  primary: "bg-action-primary text-fg-inverse hover:opacity-90 font-medium",
  confirm: "bg-action-confirm text-fg-inverse hover:opacity-90 font-medium",
  secondary: "border border-line bg-surface-raised text-fg hover:bg-surface-sunken font-medium",
  ghost: "text-fg hover:bg-hover font-medium",
  danger: "border border-line bg-surface-raised text-fg-fail hover:bg-surface-fail font-medium",
  "secondary-on-brand": "border border-line-on-brand text-fg-on-brand hover:bg-hover-on-brand font-medium",
};

const sizeClass: Record<ButtonSize, string> = {
  md: "min-h-9 px-4 py-1.5 text-label",
  lg: "min-h-12 px-6 py-2.5 text-body",
};

/** Button classes, shared by <Button> and by links that look like buttons. Safe to call on the server. */
export function buttonClasses({
  variant = "secondary",
  size = "md",
  icon = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: boolean;
  className?: string;
} = {}) {
  return cx(
    "press relative inline-flex shrink-0 items-center justify-center gap-2 rounded-tag no-underline",
    "disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed",
    variantClass[variant],
    sizeClass[size],
    // Optical alignment: the icon side carries 2px less padding (better-ui).
    icon && (size === "lg" ? "pl-[22px]" : "pl-3.5"),
    className,
  );
}
