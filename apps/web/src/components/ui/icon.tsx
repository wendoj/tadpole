import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Bookmark,
  Building2,
  Check,
  ChevronDown,
  Clock,
  FileText,
  GraduationCap,
  Hourglass,
  List,
  Lock,
  LogIn,
  LogOut,
  type LucideIcon,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  TriangleAlert,
  Upload,
  X,
} from "lucide-react";
import { cx } from "./cx";

/** Names, not components, so call sites say what the icon stands for (DESIGN.md, icons). */
const icons = {
  clock: Clock,
  check: Check,
  wait: Hourglass,
  doc: FileText,
  alert: TriangleAlert,
  upload: Upload,
  list: List,
  bookmark: Bookmark,
  bell: Bell,
  settings: SlidersHorizontal,
  "arrow-right": ArrowRight,
  external: ArrowUpRight,
  close: X,
  lock: Lock,
  plus: Plus,
  sparkle: Sparkles,
  cap: GraduationCap,
  search: Search,
  employer: Building2,
  "chevron-down": ChevronDown,
  "log-in": LogIn,
  "log-out": LogOut,
} satisfies Record<string, LucideIcon>;
export type IconName = keyof typeof icons;
type IconProps = {
  name: IconName;
  /** Rendered stroke in px. Match the adjacent text: 1.5 at 400, 2 at 500–600, 2.5 at 700 (better-ui). */
  stroke?: 1.5 | 2 | 2.5;
  /** Fills the shape with the text colour, for on-states such as a saved bookmark. */
  filled?: boolean;
  label?: string;
  className?: string;
};
/** Lucide icons at 16px with the stroke set in rendered pixels, so it stays even at any size. */
export function Icon({ name, stroke = 2, filled = false, label, className }: IconProps) {
  const Glyph = icons[name];
  return (
    <Glyph
      className={cx("size-4 shrink-0", className)}
      strokeWidth={stroke}
      absoluteStrokeWidth
      fill={filled ? "currentColor" : "none"}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
