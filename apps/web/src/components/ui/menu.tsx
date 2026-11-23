"use client";
import Link from "next/link";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { cx } from "./cx";
import { Icon, type IconName } from "./icon";
export type MenuItem = {
  label: string;
  icon: IconName;
  href?: string;
  /** Async work keeps the menu open with a spinner on the item until it settles. */
  onSelect?: () => void | Promise<void>;
};
type MenuProps = {
  /** The trigger's accessible name when its content is only an image. */
  label?: string;
  trigger: ReactNode;
  /** row: a full-width trigger with hover fill, opening upwards (a sidebar foot). avatar: a bare trigger, opening downwards. */
  look?: "row" | "avatar";
  header?: ReactNode;
  items: MenuItem[];
};
/** A small popover of actions under a trigger. Closes on a pick, a click outside or Escape. */
export function Menu({ label, trigger, look = "avatar", header, items }: MenuProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string>();
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const itemClass =
    "relative flex h-9 w-full items-center gap-2.5 rounded-panel px-2.5 text-left text-label font-medium text-fg no-underline transition-colors duration-(--duration-micro) hover:bg-hover aria-disabled:cursor-not-allowed";
  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        className={cx(
          "flex items-center gap-2.5 text-left transition-colors duration-(--duration-micro)",
          look === "row" ? "w-full rounded-panel p-2 hover:bg-hover" : "rounded-full hover:opacity-80",
        )}
      >
        {trigger}
      </button>
      {open && (
        <div
          id={id}
          className={cx(
            "absolute z-40 w-56 rounded-shell border border-line bg-surface-raised p-1 shadow-float",
            look === "row" ? "bottom-full left-0 mb-2" : "top-full right-0 mt-2",
          )}
        >
          {header && <div className="px-2.5 py-2">{header}</div>}
          {items.map((item) => {
            const content = (
              <>
                <Icon name={item.icon} className={cx(busy === item.label && "invisible")} />
                {item.label}
                {busy === item.label && (
                  <span className="absolute left-2.5 flex size-4 items-center justify-center" aria-hidden>
                    <span className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none" />
                  </span>
                )}
              </>
            );
            return item.href ? (
              <Link key={item.label} href={item.href} className={itemClass} onClick={() => setOpen(false)}>
                {content}
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                className={itemClass}
                aria-busy={busy === item.label || undefined}
                aria-disabled={busy !== undefined || undefined}
                onClick={async () => {
                  if (busy) return;
                  setBusy(item.label);
                  try {
                    await item.onSelect?.();
                  } finally {
                    setBusy(undefined);
                  }
                }}
              >
                {content}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
