import { cx } from "./cx";
import { Icon, type IconName } from "./icon";

export type StatusKind = "opened" | "closes-soon" | "waiting" | "draft-ready" | "applied" | "done";

const status: Record<StatusKind, { icon: IconName; word: string; tone: string }> = {
  opened: { icon: "clock", word: "Opened", tone: "text-fg-subtle" },
  "closes-soon": { icon: "alert", word: "Closes soon", tone: "text-fg-warn" },
  waiting: { icon: "wait", word: "Waiting on you", tone: "text-fg-warn" },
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
      <Icon name={s.icon} stroke={2} />
      {label ?? s.word}
    </span>
  );
}
