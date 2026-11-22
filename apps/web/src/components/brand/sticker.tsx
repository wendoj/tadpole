import type { CSSProperties } from "react";
import type { StickerDef } from "trazo-stickers/svg";
import { cx } from "../ui/cx";

/**
 * A trazo-stickers crayon sticker redrawn in brand colours. Each crayon layer keeps its place in the
 * artwork's light-to-dark order and takes the brand step at the same lightness, so the wax texture
 * survives the recolour. Decorative: always hidden from screen readers.
 *
 * Never pass trazo's "characters" set, which draws other companies' characters.
 */
const ramp = [
  "var(--color-sticker-ink)",
  "var(--color-sticker-deep)",
  "var(--color-sticker-mid)",
  "var(--color-sticker-soft)",
  "var(--color-sticker-pale)",
  "var(--color-sticker-light)",
];

function lightness(hex: string) {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function step(hex: string) {
  const l = lightness(hex);
  const bands = [0.18, 0.32, 0.5, 0.72, 0.9];
  const i = bands.findIndex((b) => l < b);
  return ramp[i === -1 ? ramp.length - 1 : i];
}

export function Sticker({
  def,
  size = 40,
  rotate = 0,
  tone = "brand",
  className,
  style,
}: {
  def: StickerDef;
  size?: number;
  rotate?: number;
  /** lime: the mid steps turn lime, for a sticker that sits on ultramarine. */
  tone?: "brand" | "lime";
  className?: string;
  style?: CSSProperties;
}) {
  const [, , w = 0, h = 0] = def.viewBox.split(" ").map(Number);
  return (
    <svg
      aria-hidden
      viewBox={def.viewBox}
      width={size}
      height={size}
      className={cx("shrink-0", tone === "lime" && "sticker-lime", className)}
      style={style}
    >
      <g transform={rotate ? `rotate(${rotate} ${w / 2} ${h / 2})` : undefined}>
        {def.layers ? (
          def.layers.map((layer, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: layers are a fixed, ordered list from the artwork
            <path key={i} d={layer.d} fillRule="evenodd" style={{ fill: step(layer.fill) }} />
          ))
        ) : (
          <path d={def.d} fillRule="evenodd" style={{ fill: ramp[2] }} />
        )}
      </g>
    </svg>
  );
}
