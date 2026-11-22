import type { ReactNode } from "react";
import { cx } from "./cx";

export type IconName =
  | "clock"
  | "check"
  | "wait"
  | "doc"
  | "alert"
  | "upload"
  | "list"
  | "bookmark"
  | "bell"
  | "settings"
  | "arrow-right"
  | "close"
  | "lock"
  | "plus"
  | "sparkle"
  | "cap";

const paths: Record<IconName, ReactNode> = {
  clock: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 5v3.2l2 1.3" />
    </>
  ),
  check: <path d="m3.5 8.5 3 3 6-7" />,
  wait: (
    <path d="M4.5 2.5h7M4.5 13.5h7M5 2.5c0 3 6 3.5 6 5.5s-6 2.5-6 5.5M11 2.5c0 3-6 3.5-6 5.5s6 2.5 6 5.5" />
  ),
  doc: (
    <>
      <path d="M4 2.5h5l3 3v8H4z" />
      <path d="M9 2.5v3h3" />
    </>
  ),
  alert: (
    <>
      <path d="M8 2.5 14 13H2z" />
      <path d="M8 6.5v3M8 11.2v.1" />
    </>
  ),
  upload: <path d="M8 12V3m0 0L4 7m4-4 4 4" />,
  list: <path d="M5.5 4h8M5.5 8h8M5.5 12h8M2.5 4h.01M2.5 8h.01M2.5 12h.01" />,
  bookmark: <path d="M4 2.5h8v11L8 10.5l-4 3z" />,
  bell: <path d="M4 11V7a4 4 0 0 1 8 0v4l1 1.5H3zM6.5 14h3" />,
  settings: (
    <>
      <path d="M2.5 4.5h6M11.5 4.5h2M2.5 11.5h2M7.5 11.5h6" />
      <circle cx="10" cy="4.5" r="1.5" />
      <circle cx="6" cy="11.5" r="1.5" />
    </>
  ),
  "arrow-right": <path d="M3 8h10m0 0L9 4m4 4-4 4" />,
  close: <path d="m4 4 8 8M12 4l-8 8" />,
  lock: (
    <>
      <rect x="3.5" y="7" width="9" height="6.5" rx="1" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
    </>
  ),
  plus: <path d="M8 3v10M3 8h10" />,
  sparkle: <path d="M8 2.5c.4 2.9 2.1 4.6 5 5-2.9.4-4.6 2.1-5 5-.4-2.9-2.1-4.6-5-5 2.9-.4 4.6-2.1 5-5z" />,
  cap: (
    <>
      <path d="M1.5 6.5 8 3.5l6.5 3L8 9.5z" />
      <path d="M4.5 8v3c0 .9 1.6 1.8 3.5 1.8s3.5-.9 3.5-1.8V8M14.5 6.5v3.5" />
    </>
  ),
};

type IconProps = {
  name: IconName;
  /** Rendered stroke in px. Match the adjacent text: 1.5 at 400, 2 at 500–600, 2.5 at 700 (better-ui). */
  stroke?: 1.5 | 2 | 2.5;
  label?: string;
  className?: string;
};

export function Icon({ name, stroke = 2, label, className }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={cx("size-4 shrink-0", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {paths[name]}
    </svg>
  );
}
