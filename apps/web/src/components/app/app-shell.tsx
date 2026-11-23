import Link from "next/link";
import type { ReactNode } from "react";
import { Lockup } from "@/components/brand/mark";
import { Badge, buttonClasses, cx, Icon, type IconName, Text } from "@/components/ui";
import { AccountMenu, type MenuAccount } from "./account-menu";

type Page = "matches" | "profile" | "settings";
type Props = {
  current: Page;
  account: MenuAccount;
  matchCount?: number;
  children: ReactNode;
};
const NAV: { page: Page; href: string; label: string; icon: IconName }[] = [
  { page: "matches", href: "/matches", label: "Matches", icon: "list" },
  { page: "profile", href: "/start/confirm", label: "What I'm looking for", icon: "doc" },
  { page: "settings", href: "/settings", label: "Settings", icon: "settings" },
];
function NavLinks({
  current,
  matchCount,
  compact,
}: {
  current: Page;
  matchCount?: number;
  compact?: boolean;
}) {
  return (
    <ul className={cx("flex", compact ? "gap-1" : "flex-col gap-0.5")}>
      {NAV.map((item) => {
        const selected = item.page === current;
        return (
          <li
            key={item.page}
            className={cx(
              "rounded-panel transition-colors duration-(--duration-micro)",
              selected ? "bg-surface-raised ring-1 ring-line" : "hover:bg-hover",
            )}
          >
            <Link
              href={item.href}
              aria-current={selected ? "page" : undefined}
              aria-label={compact ? item.label : undefined}
              className={cx(
                "flex items-center gap-2.5 px-2.5 text-label font-medium decoration-transparent",
                compact ? "h-8" : "h-9",
                selected ? "text-fg" : "text-fg-subtle hover:text-fg",
              )}
            >
              <Icon name={item.icon} />
              {!compact && item.label}
              {!compact && item.page === "matches" && matchCount !== undefined && (
                <Badge className="ml-auto">{matchCount}</Badge>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
function KeepCard() {
  return (
    <div className="rounded-shell bg-surface-raised p-4 ring-1 ring-line">
      <p className="flex items-center gap-2 text-label font-medium text-fg">
        <Icon name="bookmark" />
        Keep your matches
      </p>
      <Text size="body-sm" tone="subtle" className="mt-1">
        Without an account, everything is deleted after 7 days.
      </Text>
      <Link
        href="/login?next=/matches"
        className={buttonClasses({ variant: "primary", className: "mt-3 w-full" })}
      >
        Create a free account
      </Link>
    </div>
  );
}
/**
 * The signed-in app frame, after shadcn-fintech's inset sidebar: the nav and the account on a sunken
 * ground, and the page in a raised panel. Phones get a top bar instead.
 */
export function AppShell({ current, account, matchCount, children }: Props) {
  return (
    <div className="min-h-dvh bg-surface-sunken lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-6 p-3 lg:flex">
        <Link
          href="/matches"
          aria-label="tadpole, your matches"
          className="flex h-9 items-center px-2.5 text-fg no-underline"
        >
          <Lockup className="text-heading" />
        </Link>
        <nav aria-label="App">
          <NavLinks current={current} matchCount={matchCount} />
        </nav>
        <div className="mt-auto flex flex-col gap-2">
          {account.isAnonymous && <KeepCard />}
          <AccountMenu account={account} look="full" />
        </div>
      </aside>
      <header className="sticky top-0 z-10 border-b border-line bg-surface-raised lg:hidden">
        <div className="flex h-14 items-center justify-between gap-3 px-4">
          <Link
            href="/matches"
            aria-label="tadpole, your matches"
            className="flex items-center text-fg no-underline"
          >
            <Lockup className="text-heading" />
          </Link>
          <nav aria-label="App" className="flex items-center gap-2">
            <NavLinks current={current} compact />
            {account.isAnonymous && (
              <Link href="/login?next=/matches" className={buttonClasses()}>
                Sign up
              </Link>
            )}
            <AccountMenu account={account} />
          </nav>
        </div>
      </header>
      <div className="flex min-w-0 flex-1 flex-col lg:py-2 lg:pr-2">
        <div className="flex-1 bg-surface-page lg:rounded-card lg:ring-1 lg:ring-line">{children}</div>
      </div>
    </div>
  );
}
