import type { ReactNode } from "react";
import { DotGrid } from "@/components/marketing/dot-grid";
import { cx } from "../ui/cx";
import { Icon, type IconName } from "../ui/icon";

/**
 * The ultramarine strip that heads a card: the dot grid and one line icon that names what the card
 * is about, in a lime tile. Decorative, so it is hidden from screen readers.
 */
export function BrandBand({
  icon,
  small = false,
  className,
  children,
}: {
  icon?: IconName;
  /** A short band (under 80px) takes the smaller tile. */
  small?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      aria-hidden
      className={cx(
        "relative isolate flex items-center justify-center overflow-hidden bg-surface-brand",
        className,
      )}
    >
      <DotGrid className="inset-0 -z-10 size-full" />
      {icon && (
        <span
          className={cx(
            "flex items-center justify-center bg-surface-highlight text-fg",
            small ? "size-8 rounded-panel" : "size-12 rounded-shell",
          )}
        >
          <Icon name={icon} className={small ? "size-4" : "size-6"} />
        </span>
      )}
      {children}
    </div>
  );
}
