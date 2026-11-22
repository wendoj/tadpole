import { seaBubbleDef } from "trazo-stickers/svg";
import { BrandBand } from "@/components/brand/brand-band";
import { Mark } from "@/components/brand/mark";
import { Sticker } from "@/components/brand/sticker";
import { cx } from "@/components/ui";

/**
 * The mascot in an ultramarine pond with a few bubbles, for empty and loading states (M2 spec §5.2).
 * Never used on CV, profile, application or billing screens.
 */
export function PondTile({ className, swimming = false }: { className?: string; swimming?: boolean }) {
  return (
    <BrandBand className={cx("h-40 w-full rounded-card", className)}>
      <Sticker def={seaBubbleDef} size={28} className="absolute top-8 left-1/3" />
      <Sticker def={seaBubbleDef} size={18} className="absolute top-14 left-2/5" />
      <Mark className={cx("h-12 w-auto text-fg-on-brand", swimming && "motion-safe:animate-swim")} />
    </BrandBand>
  );
}
