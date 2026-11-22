import type { ReactNode } from "react";
import { cx } from "./cx";

export type Tone =
  | "default"
  | "subtle"
  | "faint"
  | "on-brand"
  | "on-brand-subtle"
  | "link"
  | "ok"
  | "warn"
  | "fail";

const toneClass: Record<Tone, string> = {
  default: "text-fg",
  subtle: "text-fg-subtle",
  faint: "text-fg-faint",
  "on-brand": "text-fg-on-brand",
  "on-brand-subtle": "text-fg-on-brand-subtle",
  link: "text-fg-link",
  ok: "text-fg-ok",
  warn: "text-fg-warn",
  fail: "text-fg-fail",
};

type TextProps = {
  children?: ReactNode;
  id?: string;
  role?: "alert" | "status";
  as?: "p" | "span" | "li" | "div";
  size?: "lead" | "body" | "body-sm";
  tone?: Tone;
  weight?: "regular" | "medium";
  measure?: boolean;
  numeric?: boolean;
  className?: string;
};

const textSize = { lead: "text-lead", body: "text-body", "body-sm": "text-body-sm" } as const;

export function Text({
  children,
  id,
  role,
  as: Tag = "p",
  size = "body",
  tone = "default",
  weight = "regular",
  measure = false,
  numeric = false,
  className,
}: TextProps) {
  return (
    <Tag
      id={id}
      role={role}
      className={cx(
        textSize[size],
        toneClass[tone],
        weight === "medium" && "font-medium",
        measure && "max-w-measure",
        numeric && "tabular-nums",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

type MetaProps = Omit<TextProps, "size" | "measure"> & { size?: "label" | "caption" };

/** Small text: meta lines, captions, labels next to controls. */
export function Meta({
  children,
  as: Tag = "p",
  size = "label",
  tone = "subtle",
  weight,
  numeric = false,
  className,
}: MetaProps) {
  return (
    <Tag
      className={cx(
        size === "label" ? "text-label" : "text-caption",
        toneClass[tone],
        (weight ?? (size === "label" ? "medium" : "regular")) === "medium" && "font-medium",
        numeric && "tabular-nums",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export type HeadingSize = "display" | "headline" | "statement" | "card-title" | "title" | "heading";

const headingClass: Record<HeadingSize, string> = {
  display: "font-display text-display text-balance",
  headline: "font-display text-headline text-balance",
  statement: "font-display text-statement",
  "card-title": "font-display text-card-title",
  title: "font-display text-title",
  heading: "text-heading",
};

type HeadingProps = {
  children?: ReactNode;
  as?: "h1" | "h2" | "h3" | "h4" | "p";
  size: HeadingSize;
  tone?: Tone;
  /**
   * The two-tone heading: the same size and weight continued in the muted grey on a new line.
   * Display, headline and title only, since the muted grey is a large-text colour.
   */
  continuation?: ReactNode;
  className?: string;
};

export function Heading({
  children,
  as: Tag = "h2",
  size,
  tone = "default",
  continuation,
  className,
}: HeadingProps) {
  return (
    <Tag className={cx(headingClass[size], toneClass[tone], className)}>
      {children}
      {continuation && (
        <>
          {" "}
          <span className="block text-fg-muted">{continuation}</span>
        </>
      )}
    </Tag>
  );
}
