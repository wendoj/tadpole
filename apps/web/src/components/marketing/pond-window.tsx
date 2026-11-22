"use client";
import { Water } from "@paper-design/shaders-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/components/ui";

const PAINTING = "/art/wivenhoe.jpg";

/**
 * Constable's "Wivenhoe Park" with the lake rippling under Paper's Water shader. The still painting
 * renders first and stays for reduced motion; the shader is masked to the lake so the sky and
 * trees stay still.
 */
export function PondWindow({ className }: { className?: string }) {
  const [moving, setMoving] = useState(false);
  const [colors, setColors] = useState<{ highlight: string; back: string }>();
  const frame = useRef<HTMLDivElement>(null);
  const clear = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    // The shader takes colour strings, so resolve the token through CSS rather than repeating its value.
    if (frame.current && clear.current)
      setColors({
        highlight: getComputedStyle(frame.current).color,
        back: getComputedStyle(clear.current).color,
      });
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Without WebGL the still painting is the whole effect, so never mount the shader.
    const webgl = Boolean(document.createElement("canvas").getContext("webgl2"));
    const update = () => setMoving(webgl && !media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <div
      ref={frame}
      aria-hidden
      className={cx("relative isolate overflow-hidden bg-surface-sunken text-fg-inverse", className)}
    >
      <span ref={clear} className="hidden text-transparent" />
      <Image src={PAINTING} alt="" fill priority unoptimized className="object-cover" />
      {moving && colors && (
        <Water
          image={PAINTING}
          fit="cover"
          scale={1}
          speed={0.35}
          // Fully transparent past the painting edge, so the still image shows through there.
          colorBack={colors.back}
          colorHighlight={colors.highlight}
          highlights={0.04}
          layering={0.25}
          edges={0}
          waves={0.18}
          caustic={0.06}
          size={2.2}
          className="art-lake absolute inset-0"
        />
      )}
    </div>
  );
}
