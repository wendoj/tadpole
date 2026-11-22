import Image from "next/image";
import { Mark } from "@/components/brand/mark";
import { cx } from "@/components/ui";

/**
 * The lake from Wivenhoe Park with the mascot on it, for empty and loading states (M2 spec §5.2).
 * Never used on CV, profile, application or billing screens.
 */
export function PondTile({ className, swimming = false }: { className?: string; swimming?: boolean }) {
  return (
    <div
      aria-hidden
      className={cx("relative isolate h-40 w-full overflow-hidden rounded-card bg-surface-sunken", className)}
    >
      <Image
        src="/art/wivenhoe-lake.jpg"
        alt=""
        fill
        unoptimized
        sizes="(min-width: 768px) 40rem, 100vw"
        className="-z-10 object-cover"
      />
      <Mark
        className={cx(
          "absolute bottom-8 left-1/2 h-10 -translate-x-1/2 text-fg-inverse",
          swimming && "motion-safe:animate-swim",
        )}
      />
    </div>
  );
}
