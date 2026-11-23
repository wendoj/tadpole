import Link from "next/link";
import { Lockup } from "@/components/brand/mark";
import { buttonClasses, cx } from "@/components/ui";
import { currentUser } from "@/lib/auth";
import { AccountMenu } from "./account-menu";
/** The page column the header aligns to, so the logo sits over the content's left edge. */
export const COLUMN = { narrow: "max-w-2xl", wide: "max-w-3xl", page: "max-w-5xl" } as const;
export type Column = keyof typeof COLUMN;
/**
 * The quiet header for onboarding pages. It reads the session itself, so "Sign in" never shows
 * to someone who already has an account; they get their avatar menu instead.
 */
export async function AppHeader({ column = "narrow" }: { column?: Column }) {
  const user = await currentUser();
  return (
    <header className="border-b border-line bg-surface-raised">
      <div className={cx("mx-auto flex h-14 items-center justify-between gap-4 px-4", COLUMN[column])}>
        <Link href="/" aria-label="tadpole home" className="flex items-center text-fg no-underline">
          <Lockup className="text-heading" />
        </Link>
        <nav className="flex min-w-0 items-center gap-1">
          {user && !user.isAnonymous ? (
            <>
              <Link href="/matches" className={buttonClasses({ variant: "ghost" })}>
                Your matches
              </Link>
              <AccountMenu account={user} />
            </>
          ) : (
            <Link href="/login" className={buttonClasses({ variant: "ghost" })}>
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
