import { cx } from "./cx";

/** Opportunity families from DESIGN.md. Off-cycle internships share the internship family. */
export type OpportunityKind = "internship" | "placement" | "spring-week" | "graduate" | "other";

export const kindLabel: Record<OpportunityKind, string> = {
  internship: "Summer internship",
  placement: "Placement",
  "spring-week": "Spring week",
  graduate: "Graduate scheme",
  other: "Other",
};

const fill: Record<OpportunityKind, { fresh: string; faded: string }> = {
  internship: { fresh: "bg-type-internship", faded: "bg-type-internship-faded" },
  placement: { fresh: "bg-type-placement", faded: "bg-type-placement-faded" },
  "spring-week": { fresh: "bg-type-spring-week", faded: "bg-type-spring-week-faded" },
  graduate: { fresh: "bg-type-graduate", faded: "bg-type-graduate-faded" },
  other: { fresh: "bg-type-other", faded: "bg-type-other-faded" },
};

export const kindSurface: Record<OpportunityKind, string> = {
  internship: "bg-type-internship-surface",
  placement: "bg-type-placement-surface",
  "spring-week": "bg-type-spring-week-surface",
  graduate: "bg-type-graduate-surface",
  other: "bg-type-other-surface",
};

export const kindFg: Record<OpportunityKind, string> = {
  internship: "text-type-internship-fg",
  placement: "text-type-placement-fg",
  "spring-week": "text-type-spring-week-fg",
  graduate: "text-type-graduate-fg",
  other: "text-type-other-fg",
};

type TypeChipProps = {
  kind: OpportunityKind;
  /** False once the role is older than a day. */
  fresh?: boolean;
  label?: string;
  className?: string;
};

/**
 * The opportunity type as a quiet tag: a paper pill whose family colour is only the dot, so a list
 * of mixed types stays calm. The pastel tints are for large tiles, never for tags (DESIGN.md).
 */
export function TypeChip({ kind, fresh = true, label, className }: TypeChipProps) {
  return (
    <span
      className={cx(
        "inline-flex h-6 w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-surface-raised pr-2.5 pl-2 text-caption font-medium text-fg ring-1 ring-line",
        className,
      )}
    >
      <span
        aria-hidden
        className={cx("size-2 shrink-0 rounded-full", fresh ? fill[kind].fresh : fill[kind].faded)}
      />
      {label ?? kindLabel[kind]}
    </span>
  );
}

type TypeSwatchProps = Omit<TypeChipProps, "label"> & {
  /** square: the swatch a quiet row shows in place of the chip. dot: the chip's dot on its own. bar: a span on the time ruler. */
  shape?: "square" | "dot" | "bar";
};

export function TypeSwatch({
  kind,
  fresh = true,
  shape = "square",
  decorative = false,
  className,
}: TypeSwatchProps & {
  /** Set when the type is already written next to the swatch, so screen readers don't hear it twice. */
  decorative?: boolean;
}) {
  const classes = cx(
    shape === "square"
      ? "size-3 shrink-0 rounded-sm"
      : shape === "dot"
        ? "size-2 shrink-0 rounded-full"
        : "h-[7px] rounded-full",
    fresh ? fill[kind].fresh : fill[kind].faded,
    className,
  );
  if (decorative) return <span aria-hidden className={classes} />;
  return <span role="img" aria-label={kindLabel[kind]} className={classes} />;
}
