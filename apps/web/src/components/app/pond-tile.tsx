import { BrandBand } from "@/components/brand/brand-band";
import { Mark } from "@/components/brand/mark";
import { cx } from "@/components/ui";

/**
 * The mascot in an ultramarine pond, for empty and loading states (M2 spec §5.2).
 * Never used on CV, profile, application or billing screens.
 */
export function PondTile({ className, swimming = false }: { className?: string; swimming?: boolean }) {
  return (
    <BrandBand className={cx("h-40 w-full rounded-card", className)}>
      <Mark className={cx("h-12 w-auto text-fg-on-brand", swimming && "motion-safe:animate-swim")} />
    </BrandBand>
  );
}
