import type { CSSProperties } from "react";
import { CurlyArrow, SchoolBackpack, SparkleFour } from "trazo-stickers";
import { cx } from "@/components/ui";

// Stickers are decoration: trazo renders them aria-hidden when no title is given. Never use trazo's
// "characters" set, which draws other companies' characters.
const delay = (ms: number) => ({ "--sticker-delay": `${ms}ms` }) as CSSProperties;

export function HighlightSparkle({ className }: { className?: string }) {
  return (
    <span className={cx("sticker pointer-events-auto absolute", className)} style={delay(900)}>
      <SparkleFour size={40} rotate={12} />
    </span>
  );
}

export function UploadPointer({ className }: { className?: string }) {
  return (
    <span className={cx("pointer-events-none absolute flex flex-col items-end gap-1", className)} aria-hidden>
      <span className="sticker -rotate-6 font-hand text-title text-fg-subtle" style={delay(1100)}>
        drop it here
      </span>
      <span className="sticker-draw block" style={delay(1200)}>
        <CurlyArrow size={84} rotate={-20} />
      </span>
    </span>
  );
}

export function PanelBackpack({ className }: { className?: string }) {
  return (
    <span className={cx("sticker pointer-events-auto absolute", className)} style={delay(700)}>
      <SchoolBackpack size={96} rotate={10} />
    </span>
  );
}
