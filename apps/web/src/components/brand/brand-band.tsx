import type { ReactNode } from "react";
import type { StickerDef } from "trazo-stickers/svg";
import { DotGrid } from "@/components/marketing/dot-grid";
import { cx } from "../ui/cx";
import { Sticker } from "./sticker";

/**
 * The ultramarine strip that heads a card: the dot grid and one crayon sticker that names what the
 * card is about. Decorative, so it is hidden from screen readers.
 */
export function BrandBand({
  sticker,
  size = 64,
  rotate = -8,
  className,
  children,
}: {
  sticker?: StickerDef;
  size?: number;
  rotate?: number;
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
      {sticker && <Sticker def={sticker} size={size} rotate={rotate} tone="lime" className="sticker" />}
      {children}
    </div>
  );
}
