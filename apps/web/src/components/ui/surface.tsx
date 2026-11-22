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
  /** none for lists whose rows carry their own padding. */
  inset?: "none" | "md" | "lg";
  className?: string;
};

const panelInset = { none: "", md: "p-4", lg: "p-6" } as const;

/** The quiet register's container: a raised panel with a 1px line. Never nested. */
export function Panel({ children, as: Tag = "div", inset = "none", className }: PanelProps) {
  return (
    <Tag
      className={cx(
        "overflow-hidden rounded-shell border border-line bg-surface-raised",
        panelInset[inset],
        className,
      )}
    >
      {children}
    </Tag>
  );
}
