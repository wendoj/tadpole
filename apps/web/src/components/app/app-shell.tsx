import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Lockup } from "@/components/brand/mark";
import { Badge, buttonClasses, cx, Icon, type IconName, Meta, Text } from "@/components/ui";
import { deadlineText } from "@/lib/kinds";

type Page = "matches" | "settings";

type Props = {
  current: Page;
  account: { email: string; isAnonymous: boolean };
  deadline?: { title: string; company: string; closesAt: Date } | null;
  matchCount?: number;
  children: ReactNode;
};

const NAV: { page: Page; href: string; label: string; icon: IconName }[] = [
  { page: "matches", href: "/matches", label: "Matches", icon: "list" },
  { page: "settings", href: "/settings", label: "Settings", icon: "settings" },
];

function NavLinks({
  current,
  matchCount,
  compact,
}: Pick<Props, "current" | "matchCount"> & { compact?: boolean }) {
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
              className={cx(
                "flex items-center gap-2.5 px-2.5 text-label font-medium decoration-transparent",
                compact ? "h-8" : "h-9",
                selected ? "text-fg" : "text-fg-subtle hover:text-fg",
              )}
            >
              <Icon name={item.icon} className={selected ? "text-fg-link" : undefined} />
              <span className={cx(compact && "sr-only sm:not-sr-only")}>{item.label}</span>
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
    <div className="on-brand relative isolate overflow-hidden rounded-panel bg-surface-brand p-4 text-fg-on-brand">
      <Image
        src="/art/pond-dither.png"
        alt=""
        fill
        unoptimized
        sizes="16rem"
        className="art-pixel -z-10 object-cover object-bottom opacity-50"
      />
      <p className="flex items-center gap-1.5 text-label font-medium">
        <Icon name="lock" />
        Keep your matches
      </p>
      <Text size="body-sm" tone="on-brand" className="mt-1">
        Without an account, your CV and matches are deleted after 7 days. An account is free.
      </Text>
      <Link
        href="/login?next=/matches"
        className={buttonClasses({ variant: "light", className: "mt-3 w-full" })}
      >
        Create a free account
      </Link>
    </div>
  );
}

function NextDeadline({ deadline }: { deadline: NonNullable<Props["deadline"]> }) {
  return (
    <div className="rounded-panel border border-line bg-surface-raised p-3">
      <Meta tone="faint" className="flex items-center gap-1.5">
        <Icon name="clock" />
        Next deadline
      </Meta>
      <Text size="body-sm" weight="medium" className="mt-1.5 line-clamp-2">
        {deadline.title}
      </Text>
      <Meta tone="subtle" weight="regular">
        {deadline.company}
      </Meta>
      <p className="mt-1.5 font-mono text-caption text-fg-warn tabular-nums">
        {deadlineText(deadline.closesAt, false)}
      </p>
    </div>
  );
}

/** The signed-in app frame: a sidebar on wide screens, a top bar on phones (after BoardUI's dashboard sidebar). */
export function AppShell({ current, account, deadline, matchCount, children }: Props) {
  return (
    <div className="min-h-dvh lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 border-r border-line bg-surface-sunken p-4 lg:flex">
        <Link
          href="/"
          aria-label="tadpole home"
          className="flex h-9 items-center px-2.5 text-fg-link no-underline"
        >
          <Lockup className="text-heading" />
        </Link>
        <nav aria-label="App">
          <NavLinks current={current} matchCount={matchCount} />
        </nav>
        {deadline && <NextDeadline deadline={deadline} />}
        <div className="mt-auto">
          {account.isAnonymous ? (
            <KeepCard />
          ) : (
            <div className="px-2.5">
              <Meta tone="subtle" weight="regular" className="truncate">
                {account.email}
              </Meta>
            </div>
          )}
        </div>
      </aside>

      <header className="sticky top-0 z-10 border-b border-line bg-surface-raised lg:hidden">
        <div className="flex h-14 items-center justify-between gap-3 px-4">
          <Link href="/" aria-label="tadpole home" className="flex items-center text-fg-link no-underline">
            <Lockup className="text-heading" />
          </Link>
          <nav aria-label="App" className="flex items-center gap-2">
            <NavLinks current={current} compact />
            {account.isAnonymous && (
              <Link href="/login?next=/matches" className={buttonClasses({ variant: "primary" })}>
                Sign up
              </Link>
            )}
          </nav>
        </div>
        {deadline && (
          <p className="flex items-center gap-1.5 border-t border-line px-4 py-2 font-mono text-caption text-fg-subtle tabular-nums">
            <Icon name="clock" className="text-fg-warn" />
            <span className="truncate">
              {deadline.company} {deadlineText(deadline.closesAt, false).replace(/^C/, "c")}
            </span>
          </p>
        )}
      </header>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
