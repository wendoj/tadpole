import Image from "next/image";
import { Mark } from "@/components/brand/mark";
import { cx } from "@/components/ui";

/**
 * The dithered pond from the landing page, with the mascot, for empty and loading states
 * (M2 spec §5.2). Never used on CV, profile, application or billing screens.
 */
export function PondTile({ className, swimming = false }: { className?: string; swimming?: boolean }) {
  return (
    <div
      aria-hidden
      className={cx("relative isolate h-40 w-full overflow-hidden rounded-panel bg-surface-brand", className)}
    >
      <Image
        src="/art/pond-dither.png"
        alt=""
        fill
        unoptimized
        sizes="(min-width: 768px) 40rem, 100vw"
        className="art-pixel -z-10 object-cover object-bottom"
      />
      <Mark
        className={cx(
          "absolute bottom-6 left-1/2 h-10 -translate-x-1/2 text-fg-on-brand",
          swimming && "motion-safe:animate-swim",
        )}
      />
    </div>
  );
}
