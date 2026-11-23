"use client";

import type { MouseEvent, ReactNode } from "react";
import { type ButtonSize, type ButtonVariant, buttonClasses } from "./button-classes";
import { cx } from "./cx";
import { Icon, type IconName } from "./icon";

type ButtonProps = {
  children?: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  /** Fills the icon, for an on-state such as a saved bookmark. */
  iconFilled?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
  /** Keeps the label and width, shows a spinner and blocks repeat presses while focus stays put. */
  pending?: boolean;
  label?: string;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
};

export function Button({
  children,
  variant = "secondary",
  size = "md",
  icon,
  iconFilled = false,
  type = "button",
  disabled,
  pending = false,
  label,
  onClick,
  className,
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      aria-disabled={pending || undefined}
      aria-busy={pending || undefined}
      aria-label={label}
      onClick={(e) => {
        if (pending) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      className={buttonClasses({ variant, size, icon: Boolean(icon), className })}
    >
      {icon && <Icon name={icon} stroke={2} filled={iconFilled} className={cx(pending && "invisible")} />}
      {children !== undefined && <span className={cx(pending && "invisible")}>{children}</span>}
      {pending && (
        <span className="absolute inset-0 flex items-center justify-center" aria-hidden>
          <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none" />
        </span>
      )}
    </button>
  );
}

type TextButtonProps = {
  children?: ReactNode;
  tone?: "link" | "subtle";
  onClick?: () => void;
  className?: string;
};

/** An inline action that reads as a link: undo, mark as applied. */
export function TextButton({ children, tone = "link", onClick, className }: TextButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        "text-label font-medium underline transition-colors duration-(--duration-micro)",
        tone === "link" ? "text-fg-link hover:text-fg-link-hover" : "text-fg-subtle hover:text-fg",
        className,
      )}
    >
      {children}
    </button>
  );
}
