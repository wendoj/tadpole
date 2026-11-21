import { cx } from "../ui/cx";

type MarkProps = {
  className?: string;
  /** The eye shows the ground through the body, so it takes the ground's fill. */
  eyeClassName?: string;
};

/** Placeholder tadpole mark until the logo round delivers the real one. */
export function Mark({ className, eyeClassName = "fill-surface-brand" }: MarkProps) {
  return (
    <svg viewBox="0 0 40 40" className={cx("fill-current", className)} aria-hidden>
      <path d="M14 4a10 10 0 0 1 9.2 13.9c1.6 2.9 4.2 3.6 7.1 3.2 2.6-.4 5.3.6 6.7 3.4-3.6-1.7-6.1.2-8.7 2.4-3 2.5-6.6 2.9-9.2.8A10 10 0 1 1 14 4Z" />
      <circle cx="17.5" cy="12" r="2.2" className={eyeClassName} />
    </svg>
  );
}
