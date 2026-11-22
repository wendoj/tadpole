"use client";
import { Dithering } from "@paper-design/shaders-react";
import { useEffect, useState } from "react";
import { cx } from "@/components/ui";
import { DotGrid } from "./dot-grid";

type Colors = { back: string; front: string };

/**
 * A slow 4x4 ordered-dither warp in two brand blues (Paper Shaders, Apache-2.0), behind ultramarine
 * panels. Decoration only. Colours come from the theme so no hex lives here. Without WebGL it falls back
 * to the dot grid, and under reduced motion the pattern holds still.
 */
export function DitherField({ className }: { className?: string }) {
  const [colors, setColors] = useState<Colors | null>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") ?? probe.getContext("webgl"))) return;
    const css = getComputedStyle(document.documentElement);
    setColors({
      back: css.getPropertyValue("--color-surface-brand").trim(),
      front: css.getPropertyValue("--color-dither").trim(),
    });
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(motion.matches);
    const onChange = () => setStill(motion.matches);
    motion.addEventListener("change", onChange);
    return () => motion.removeEventListener("change", onChange);
  }, []);

  if (!colors?.back || !colors.front) return <DotGrid className={cx("inset-0 -z-10 size-full", className)} />;
  return (
    <div aria-hidden className={cx("pointer-events-none absolute inset-0 -z-10", className)}>
      <Dithering
        colorBack={colors.back}
        colorFront={colors.front}
        shape="warp"
        type="4x4"
        size={2}
        scale={0.9}
        speed={still ? 0 : 0.25}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}
