import Link from "next/link";
import { Lockup } from "@/components/brand/mark";
import { buttonClasses, cx, Icon } from "@/components/ui";
import { deadlineText } from "@/lib/kinds";

/** The page column the header aligns to, so the logo sits over the content's left edge. */
export const COLUMN = { narrow: "max-w-2xl", wide: "max-w-3xl", page: "max-w-5xl" } as const;
export type Column = keyof typeof COLUMN;

type Props = {
  column?: Column;
  deadline?: { title: string; company: string; closesAt: Date } | null;
  account?: { email: string; isAnonymous: boolean } | null;
  /** Set on the sign-in page itself, which has no use for a "Sign in" link. */
  onSignIn?: boolean;
};

/** The quiet app header, with the deadline clock chip (M2 spec §5.2). */
export function AppHeader({ column = "narrow", deadline, account, onSignIn = false }: Props) {
  return (
    <header className="border-b border-line bg-surface-raised">
      <div className={cx("mx-auto flex h-14 items-center justify-between gap-4 px-4", COLUMN[column])}>
        <Link href="/" aria-label="tadpole home" className="flex items-center text-fg no-underline">
          <Lockup className="text-heading" />
        </Link>
        <nav className="flex min-w-0 items-center gap-1">
          {deadline && (
            <p className="hidden min-w-0 items-center gap-1.5 rounded-tag bg-surface-sunken px-3 py-1 text-label font-medium tabular-nums md:flex">
              <Icon name="clock" className="shrink-0" />
              <span className="truncate">
                {deadline.company} closes{" "}
                {deadlineText(deadline.closesAt, false).replace(/^Closes [^,]+, /, "")}
              </span>
            </p>
          )}
          {account && (
            <Link href="/settings" className={buttonClasses({ variant: "ghost" })}>
              Settings
            </Link>
          )}
          {!onSignIn && (!account || account.isAnonymous) && (
            <Link href="/login" className={buttonClasses({ variant: "ghost" })}>
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
