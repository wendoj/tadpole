import type { ReactNode } from "react";
import { cx } from "./cx";
import { kindSurface, type OpportunityKind } from "./type-chip";

type StatementCardProps = {
  children?: ReactNode;
  as?: "article" | "div" | "section";
  /** paper on a brand field, brand on a page, or a family tint (loud surfaces only). */
  tone?: "paper" | "brand" | { tint: OpportunityKind };
  className?: string;
};

export function StatementCard({
  children,
  as: Tag = "article",
  tone = "paper",
  className,
}: StatementCardProps) {
  const toneClass =
    tone === "paper"
      ? "bg-surface-page text-fg"
      : tone === "brand"
        ? "on-brand bg-surface-brand text-fg-on-brand"
        : cx(kindSurface[tone.tint], "text-fg");
  return <Tag className={cx("rounded-card p-6", toneClass, className)}>{children}</Tag>;
}

type PanelProps = {
  children?: ReactNode;
  as?: "div" | "section" | "aside";
  className?: string;
};

/** The quiet register's container: a raised panel with a 1px line. Never nested. */
export function Panel({ children, as: Tag = "div", className }: PanelProps) {
  return (
    <Tag className={cx("overflow-hidden rounded-shell border border-line bg-surface-raised", className)}>
      {children}
    </Tag>
  );
}
