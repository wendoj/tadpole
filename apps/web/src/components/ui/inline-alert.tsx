import type { ReactNode } from "react";
import { cx } from "./cx";

type InlineAlertProps = {
  children?: ReactNode;
  id?: string;
  tone?: "fail" | "warn" | "ok";
  className?: string;
};

const toneClass = {
  fail: "bg-surface-fail text-fg-fail",
  warn: "bg-surface-warn text-fg-warn",
  ok: "bg-surface-ok text-fg-ok",
} as const;

/** A short message tied to a control. Errors name the problem and the recovery. */
export function InlineAlert({ children, id, tone = "fail", className }: InlineAlertProps) {
  return (
    <p
      id={id}
      role={tone === "fail" ? "alert" : "status"}
      className={cx("rounded-tag px-2.5 py-1.5 text-body-sm", toneClass[tone], className)}
    >
      {children}
    </p>
  );
}
