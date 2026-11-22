import Link from "next/link";
import { Lockup } from "@/components/brand/mark";
import { Icon } from "@/components/ui";
import { deadlineText } from "@/lib/kinds";

type Props = {
  deadline?: { title: string; company: string; closesAt: Date } | null;
  account?: { email: string; isAnonymous: boolean } | null;
};

/** The quiet app header, with the deadline clock chip (M2 spec §5.2). */
export function AppHeader({ deadline, account }: Props) {
  return (
    <header className="border-b border-line bg-surface-raised">
      <div className="mx-auto flex h-14 max-w-page items-center justify-between gap-3 px-4 md:px-8">
        <Link href="/" aria-label="tadpole home" className="text-fg-link no-underline">
          <Lockup className="text-heading" />
        </Link>
        <div className="flex min-w-0 items-center gap-2">
          {deadline && (
            <p className="hidden min-w-0 items-center gap-1.5 truncate rounded-full bg-surface-sunken px-3 py-1 text-label font-medium tabular-nums sm:flex">
              <Icon name="clock" className="shrink-0" />
              <span className="truncate">
                Your next deadline: {deadline.title} at {deadline.company}.{" "}
                {deadlineText(deadline.closesAt, false).replace(/^Closes [^,]+, /, "")}
              </span>
            </p>
          )}
          {account && (
            <Link href="/settings" className="text-label font-medium text-fg-subtle">
              Settings
            </Link>
          )}
          {account && !account.isAnonymous ? null : (
            <Link href="/login" className="text-label font-medium text-fg-link">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
