import { cx } from "@/components/ui";

// Authored arrows, one stroke each with a two-stroke head. pathLength="1" lets CSS draw them in.
const arrows = {
  right: {
    viewBox: "0 0 132 64",
    shaft: "M6 10 C 46 2, 92 8, 120 44",
    head: "M104 42 L121 46 L119 29",
    size: "h-16 w-32",
  },
  down: {
    viewBox: "0 0 64 84",
    shaft: "M22 6 C 4 32, 12 58, 42 74",
    head: "M27 73 L44 76 L42 59",
    size: "h-20 w-16",
  },
  // Rises from below and curls left, for a note under a frame that points back up into it.
  up: {
    viewBox: "0 0 64 72",
    shaft: "M56 66 C 26 64, 10 44, 14 10",
    head: "M5 21 L14 8 L24 19",
    size: "h-16 w-14",
  },
  // Bows out to the right and comes back in, so its tip lands just after the upload's heading.
  into: {
    viewBox: "0 0 80 232",
    shaft: "M30 4 C 78 60, 78 170, 8 227",
    head: "M23.8 224.6 L8 227 L11.1 211.4",
    size: "h-58 w-20",
  },
} as const;

/**
 * A hand-written note with a drawn arrow that points at the thing it names. Decoration: the thing
 * itself is labelled in the interface, so the note is hidden from screen readers.
 */
export function HandNote({
  children,
  direction,
  className,
}: {
  children: string;
  direction: keyof typeof arrows;
  className?: string;
}) {
  const a = arrows[direction];
  return (
    <span
      aria-hidden
      className={cx(
        "pointer-events-none flex text-fg-link",
        direction === "right"
          ? "items-end gap-1"
          : direction === "up"
            ? "flex-row-reverse items-end justify-end gap-2"
            : direction === "into"
              ? "flex-col items-end"
              : "flex-col items-start",
        className,
      )}
    >
      <span className="hand-note -rotate-3 whitespace-nowrap font-hand text-title leading-none">
        {children}
      </span>
      <svg
        aria-hidden
        viewBox={a.viewBox}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cx("hand-arrow shrink-0", a.size, direction === "down" && "ml-6")}
      >
        <path d={a.shaft} pathLength="1" />
        <path d={a.head} pathLength="1" className="hand-arrow-head" />
      </svg>
    </span>
  );
}
