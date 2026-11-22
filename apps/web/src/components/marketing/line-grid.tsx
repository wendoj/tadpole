import { cx } from "@/components/ui";

/**
 * A faint isometric line grid clipped to a corner wedge (after paper.design). Decoration only:
 * hairline strokes in the line colour, never full-bleed.
 */
export function LineGrid({ className, onBrand = false }: { className?: string; onBrand?: boolean }) {
  return (
    <svg
      aria-hidden
      className={cx(
        "line-grid pointer-events-none absolute",
        onBrand ? "text-line-on-brand" : "text-line-strong",
        className,
      )}
    >
      <defs>
        <pattern id="iso" width="28" height="48.5" patternUnits="userSpaceOnUse">
          <path
            d="M0 0 L28 48.5 M28 0 L0 48.5 M0 24.25 H28"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.75"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#iso)" />
    </svg>
  );
}
