import { Mark } from "@/components/brand/mark";
import { cx } from "@/components/ui";

/**
 * A still, dithered pond for empty and loading states (M2 spec §5.2). Never used on CV,
 * profile, application or billing screens.
 */
export function PondTile({ className, swimming = false }: { className?: string; swimming?: boolean }) {
  return (
    <div
      aria-hidden
      className={cx("relative isolate h-32 w-full overflow-hidden rounded-panel bg-surface-brand", className)}
    >
      <svg className="absolute inset-0 size-full" preserveAspectRatio="none" role="presentation">
        <defs>
          <pattern id="pond-dots" width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="2" height="2" fill="var(--color-fg-on-brand)" opacity="0.35" />
            <rect x="3" y="3" width="2" height="2" fill="var(--color-fg-on-brand)" opacity="0.18" />
          </pattern>
          <pattern id="pond-water" width="4" height="4" patternUnits="userSpaceOnUse">
            <rect width="2" height="2" fill="var(--color-fg)" opacity="0.35" />
          </pattern>
        </defs>
        <rect width="100%" height="45%" fill="url(#pond-dots)" />
        <rect y="45%" width="100%" height="55%" fill="url(#pond-water)" />
        <rect y="45%" width="100%" height="2" fill="var(--color-fg-on-brand)" opacity="0.6" />
      </svg>
      <Mark
        className={cx(
          "absolute top-[58%] left-1/2 h-10 -translate-x-1/2 text-fg-on-brand",
          swimming && "motion-safe:animate-[pond-swim_2.4s_ease-in-out_infinite]",
        )}
      />
    </div>
  );
}
