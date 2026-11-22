#!/usr/bin/env node
// Builds the landing page's dithered art from public-domain paintings (DESIGN.md, Imagery).
// Needs ffmpeg on PATH. Usage: node scripts/dither-art.mjs <dir with the source JPEGs>
// Sources (Wikimedia Commons, public domain):
//   wivenhoe.jpg  John Constable, "Wivenhoe Park, Essex" (1816), Google Art Project scan
//   athens.jpg    Raphael, "The School of Athens" (1509–11)
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const src = process.argv[2];
if (!src) {
  console.error("usage: node scripts/dither-art.mjs <source dir>");
  process.exit(2);
}
const out = new URL("../public/art/", import.meta.url).pathname;

const hex = (h) => [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16));
const INK = hex("#0e1030");
const DEEP = hex("#1c27c9");
const BRAND = hex("#2b3bff");
const LIGHT = hex("#5a67ff");
const PALE = hex("#aab2ff");

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

function gray(file, width, crop) {
  const vf = `${crop ? `crop=${crop},` : ""}scale=${width}:-2:flags=area,format=gray`;
  const probe = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-vf", vf, "-f", "rawvideo", "-"], {
    maxBuffer: 1 << 28,
  });
  return { data: probe, width, height: probe.length / width };
}

/** Every output pixel is one ramp colour, picked by a 4x4 Bayer threshold, then upscaled 2x. */
function dither({ data, width, height }, ramp, { gamma = 1, lift = 0 } = {}) {
  const rgb = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const v = Math.min(0.9999, Math.max(0, ((data[y * width + x] ?? 0) / 255) ** gamma + lift));
      const p = v * (ramp.length - 1);
      const i = Math.floor(p);
      const c = p - i > BAYER[(y % 4) * 4 + (x % 4)] ? ramp[i + 1] : ramp[i];
      c.forEach((ch, k) => {
        rgb[(y * width + x) * 3 + k] = ch;
      });
    }
  }
  return { rgb, width, height };
}

function writePng({ rgb, width, height }, name) {
  execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-y",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgb24",
      "-s",
      `${width}x${height}`,
      "-i",
      "-",
      "-vf",
      "scale=iw*2:ih*2:flags=neighbor",
      "-frames:v",
      "1",
      "-pred",
      "mixed",
      join(out, name),
    ],
    { input: rgb },
  );
}

execFileSync("mkdir", ["-p", out]);
writePng(
  dither(gray(join(src, "wivenhoe.jpg"), 960), [INK, DEEP, BRAND, LIGHT, PALE], { gamma: 1.5 }),
  "pond-dither.png",
);
writePng(
  dither(gray(join(src, "athens.jpg"), 900, "iw*0.86:ih*0.66:iw*0.07:ih*0.1"), [INK, DEEP, BRAND, LIGHT], {
    gamma: 1.3,
  }),
  "athens-dither.png",
);
execFileSync("ffmpeg", [
  "-v",
  "error",
  "-y",
  "-i",
  join(src, "wivenhoe.jpg"),
  "-vf",
  "scale=2400:-2:flags=lanczos",
  "-q:v",
  "4",
  join(out, "wivenhoe.jpg"),
]);
console.log(`wrote ${out}`);
