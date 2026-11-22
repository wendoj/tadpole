import { cx } from "./cx";
import { Icon, type IconName } from "./icon";

export type StatusKind = "opened" | "closes-soon" | "waiting" | "draft-ready" | "applied" | "done";

// Ink for everything that needs the student, subtle for everything that doesn't. Warning
// colours are kept for real problems (errors, failed payments), not for ordinary deadlines.
const status: Record<StatusKind, { icon: IconName | "dot"; word: string; tone: string }> = {
  opened: { icon: "clock", word: "Opened", tone: "text-fg-subtle" },
  "closes-soon": { icon: "clock", word: "Closes soon", tone: "text-fg" },
  waiting: { icon: "dot", word: "Ready for you", tone: "text-fg" },
  "draft-ready": { icon: "doc", word: "Draft ready", tone: "text-fg-subtle" },
  applied: { icon: "check", word: "Applied", tone: "text-fg-ok" },
  done: { icon: "check", word: "Done", tone: "text-fg-ok" },
};

type StatusProps = {
  kind: StatusKind;
  /** Replaces the default word, such as "Opened 2h ago". The glyph stays. */
  label?: string;
  className?: string;
};

/** Status is always a glyph plus a word, never colour alone (DESIGN.md). */
export function Status({ kind, label, className }: StatusProps) {
  const s = status[kind];
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 whitespace-nowrap text-label font-medium",
        s.tone,
        className,
      )}
    >
      {s.icon === "dot" ? (
        <span className="size-2 shrink-0 rounded-full bg-focus" aria-hidden />
      ) : (
        <Icon name={s.icon} stroke={2} />
      )}
      {label ?? s.word}
    </span>
  );
}
