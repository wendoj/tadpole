"use client";
import { useEffect, useRef } from "react";

// Ordered dithering over brand colours (M2 spec §5.1). Every colour that can sit behind
// paper-coloured text keeps 4.5:1 or better against it; lime only appears off the text column.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const INK = [14, 16, 48];
const DEEP = [28, 39, 201];
const BRAND = [43, 59, 255];
const LIGHT = [74, 86, 255];
const LIME = [212, 242, 74];

type Rgb = number[];
const mix = (a: Rgb, b: Rgb, f: number) => a.map((x, i) => x + ((b[i] ?? 0) - x) * f);
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Picks between two ramp colours with the Bayer threshold, so every pixel is a solid brand colour. */
function dither(ramp: Rgb[], v: number, x: number, y: number): Rgb {
  const p = Math.max(0, Math.min(0.9999, v)) * (ramp.length - 1);
  const i = Math.floor(p);
  const threshold = BAYER[(y % 4) * 4 + (x % 4)] ?? 0.5;
  return (p - i > threshold ? ramp[i + 1] : ramp[i]) ?? INK;
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, wide: boolean) {
  const img = ctx.createImageData(w, h);
  const water = Math.round(h * 0.72);
  const night = Math.max(0, (t - 0.45) / 0.55);
  const skyRamp = night > 0.5 ? [INK, DEEP, BRAND] : [DEEP, BRAND, LIGHT];
  const sun = { x: w * (0.86 - t * 0.2), y: h * (0.18 + t * 0.5), r: h * 0.06 };
  const moon = { x: w * 0.84, y: h * 0.2, r: h * 0.05 };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let c: Rgb;
      if (y < water) {
        const clouds =
          0.5 + 0.5 * Math.sin(x * 0.045 + t * 6 + Math.sin(y * 0.09) * 2) * Math.sin(y * 0.07 - t * 3);
        const height = 1 - y / water;
        const light = (1 - night) * (0.35 + clouds * 0.35) + night * (0.15 + height * 0.25);
        c = dither(skyRamp, light, x, y);
        if (night > 0.3 && hash(x, y) > 0.996) c = LIGHT;
        if (wide && night < 0.6 && Math.hypot(x - sun.x, y - sun.y) < sun.r) c = LIME;
        if (night > 0.6) {
          const d = Math.hypot(x - moon.x, y - moon.y);
          if (d < moon.r && Math.hypot(x - moon.x - moon.r * 0.4, y - moon.y) > moon.r * 0.8) c = LIGHT;
        }
      } else {
        const depth = (y - water) / (h - water);
        const ripple = Math.sin(x * 0.18 + y * 0.9 + t * 20) > 0.92 ? 0.35 : 0;
        c = dither([INK, DEEP, BRAND], (1 - night * 0.6) * (0.6 - depth * 0.5) + ripple, x, y);
        if (y === water) c = mix(LIGHT, BRAND, night);
      }
      const reed =
        (x < w * 0.04 || x > w * 0.97) && y > water - h * 0.07 - hash(x, 1) * h * 0.05 && hash(x, 2) > 0.8;
      if (reed) c = INK;
      const o = (y * w + x) * 4;
      img.data[o] = c[0] ?? 0;
      img.data[o + 1] = c[1] ?? 0;
      img.data[o + 2] = c[2] ?? 0;
      img.data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

export const clockLabel = (t: number) => {
  const minutes = Math.round((7 + t * 16) * 60);
  const h24 = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${((h24 + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h24 < 12 ? "am" : "pm"}`;
};

/**
 * A fixed pixel pond behind the landing page that goes from morning to night as you scroll.
 * Still frame only under reduced motion, data saver or a low-power device.
 */
export function Pond({ onTime }: { onTime?: (t: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      (navigator.hardwareConcurrency ?? 8) <= 4 ||
      Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    document.documentElement.dataset.pond = "on";

    let frame = 0;
    let last = -1;
    const progress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return still || max <= 0 ? 0 : Math.min(1, window.scrollY / max);
    };
    const size = () => {
      const wide = window.innerWidth >= 700;
      canvas.width = wide ? 480 : 240;
      canvas.height = Math.round((canvas.width * window.innerHeight) / window.innerWidth);
      last = -1;
    };
    const render = () => {
      frame = 0;
      const t = Math.round(progress() * 200) / 200;
      if (t === last || document.hidden) return;
      last = t;
      draw(ctx, canvas.width, canvas.height, t, window.innerWidth >= 1200);
      onTime?.(t);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    size();
    render();
    if (still) return () => delete document.documentElement.dataset.pond;

    window.addEventListener("scroll", schedule, { passive: true });
    const onResize = () => {
      size();
      schedule();
    };
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", schedule);
      delete document.documentElement.dataset.pond;
    };
  }, [onTime]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 size-full"
      style={{ imageRendering: "pixelated" }}
    />
  );
}
