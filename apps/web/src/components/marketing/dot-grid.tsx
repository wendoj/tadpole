import { cx } from "@/components/ui";

/**
 * A faint dot grid that fades out toward the bottom (after Cloudflare's hero). Decoration only, for
 * ultramarine panels.
 */
export function DotGrid({ className }: { className?: string }) {
  return (
    <svg aria-hidden className={cx("dot-grid pointer-events-none absolute text-line-on-brand", className)}>
      <defs>
        <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="7" cy="7" r="1.1" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dots)" />
    </svg>
  );
}
