import Image from "next/image";
import Link from "next/link";
import { StartForm } from "@/components/app/start-form";
import { Lockup, Mark } from "@/components/brand/mark";
import { OpenBoard } from "@/components/marketing/open-board";
import { buttonClasses, Heading, Icon, Meta, Text, TypeChip } from "@/components/ui";
import { type OpenBoard as Board, getOpenBoard } from "@/lib/board";

// Counts on this page are read from the jobs table, so refresh them every ten minutes.
export const revalidate = 600;

// Employers whose own public job boards tadpole checks (seeds/companies.csv). Listed as places we
// look, never as partners (PRODUCT.md, "Be honest about coverage").
const EMPLOYERS = [
  "Jane Street",
  "Optiver",
  "Jump Trading",
  "Hudson River Trading",
  "DRW",
  "IMC",
  "Squarepoint",
  "Point72",
  "Palantir",
  "Stripe",
  "Databricks",
  "Datadog",
  "Cloudflare",
  "Figma",
  "Monzo",
  "Deliveroo",
];

const PROMISES = ["Free", "No account needed", "Your contact details never reach the AI"];

const WHY = [
  {
    title: "A reason you can use",
    body: "Each role points at the line on your CV that earned it, so you know what to lead with.",
  },
  {
    title: "Every deadline on one line",
    body: "Roles are ranked by fit, and you can see at a glance which one closes first.",
  },
  {
    title: "Apply on the employer's site",
    body: "We send you to the real application. We never apply for you without asking.",
  },
];

const KEEPS = [
  "Your name, email and phone number never reach the AI that reads your CV.",
  "Without an account, everything is deleted after 7 days.",
  "Download or delete your data whenever you like.",
];

const NEVER = [
  "Apply for you without asking.",
  "Share your CV with employers.",
  "Copy listings from LinkedIn or Indeed.",
];

const page = "mx-auto max-w-page px-6 md:px-10";
const frame = "mx-auto max-w-page border-x border-line px-6 md:px-10";

function Nav() {
  return (
    <nav className={`${page} flex h-16 items-center justify-between`}>
      <Link href="/" className="flex items-center text-fg-on-brand no-underline" aria-label="tadpole home">
        <Lockup className="text-heading" />
      </Link>
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="rounded-tag px-3 py-2 text-label font-medium text-fg-on-brand no-underline transition-colors duration-(--duration-micro) hover:bg-hover-on-brand"
        >
          Sign in
        </Link>
        <a href="#start" className={buttonClasses({ variant: "light" })}>
          Find my matches
        </a>
      </div>
    </nav>
  );
}

function Proof({ board }: { board: Board }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-caption text-fg-on-brand tabular-nums">
      <span className="flex items-center gap-2">
        <span className="size-1.5 rounded-full bg-focus-on-brand motion-safe:animate-pulse" aria-hidden />
        {board.total} UK early-careers roles open now
      </span>
      <span aria-hidden>·</span>
      <span>from {board.employers} employers' own job boards</span>
    </p>
  );
}

function Hero({ board }: { board: Board | null }) {
  return (
    <header className="on-brand relative isolate overflow-hidden bg-surface-brand text-fg-on-brand">
      <Image
        src="/art/pond-dither.png"
        alt=""
        fill
        priority
        unoptimized
        className="art-pixel -z-10 object-cover object-bottom"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-surface-brand via-surface-brand/75 to-surface-brand/10" />
      <Nav />
      <div
        className={`${page} grid gap-12 pt-12 pb-20 md:pt-20 lg:grid-cols-12 lg:items-center lg:gap-16 lg:pb-28`}
      >
        <div className="lg:col-span-7">
          {board && <Proof board={board} />}
          <Heading as="h1" size="display" tone="on-brand" className="mt-6">
            Roles that fit your CV, the day they open.
          </Heading>
          <Text size="lead" tone="on-brand" className="mt-6 max-w-lg">
            Internships, placements, spring weeks and graduate schemes, ranked against your CV, with the
            reason each one fits and the date it closes.
          </Text>
          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
            {PROMISES.map((p) => (
              <li key={p} className="flex items-center gap-1.5 text-label font-medium text-fg-on-brand">
                <Icon name="check" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <section
          id="start"
          aria-labelledby="start-title"
          className="scroll-mt-6 rounded-card bg-surface-page p-5 text-fg shadow-2xl shadow-surface-inverse/40 ring-1 ring-surface-inverse/10 sm:p-6 lg:col-span-5"
        >
          <div className="flex items-baseline justify-between gap-3">
            <Heading as="h2" size="card-title">
              <span id="start-title">See what fits you</span>
            </Heading>
            <Meta tone="faint" weight="regular">
              About a minute
            </Meta>
          </div>
          <div className="mt-4">
            <StartForm siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} />
          </div>
        </section>
      </div>
    </header>
  );
}

function OpenNow({ board, now }: { board: Board; now: number }) {
  const shown = Math.min(8, board.latest.length);
  return (
    <section className={`${frame} py-24 md:py-32`}>
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <Heading size="headline" className="max-w-headline lg:col-span-7">
          Open right now.
        </Heading>
        <Text size="lead" tone="subtle" className="max-w-md lg:col-span-5 lg:justify-self-end">
          The newest roles from employers' own job boards, which we check several times a day. Drop your CV
          and we rank every one of them for you.
        </Text>
      </div>
      <div className="mt-12">
        <OpenBoard rows={board.latest} byType={board.byType} total={board.total} now={now} />
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <Meta tone="subtle" weight="regular" className="tabular-nums">
          Showing the newest {shown} of {board.total}. Banks, the Big 4 and asset managers come next.
        </Meta>
        <a href="#start" className={buttonClasses({ variant: "go", size: "lg", icon: true })}>
          <Icon name="upload" />
          Rank these for my CV
        </a>
      </div>
    </section>
  );
}

function ExampleMatch() {
  return (
    <figure className="rounded-card bg-surface-page p-5 text-fg shadow-2xl shadow-surface-inverse/40 ring-1 ring-surface-inverse/10 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <TypeChip kind="internship" />
        <Meta tone="faint">Example</Meta>
      </div>
      <Heading as="p" size="card-title" className="mt-4">
        Software Engineering Intern
      </Heading>
      <Meta tone="subtle" className="mt-1">
        A trading firm · London
      </Meta>
      <div className="mt-5 border-t border-line pt-4">
        <Meta>Why you</Meta>
        <Text className="mt-1">
          You've built a Python service that handles payments, and this team writes Python every day.
        </Text>
        <div className="mt-3 flex items-start gap-3">
          <span className="mt-2.5 h-px w-6 shrink-0 bg-fg" aria-hidden />
          <Meta weight="regular">
            From your CV:{" "}
            <span className="rounded-tag bg-highlight px-1.5 py-0.5 text-fg">
              Built a Python service that reconciles card payments
            </span>
          </Meta>
        </div>
      </div>
      <div className="mt-5 border-t border-line pt-4">
        <div className="relative h-1 rounded-tag bg-surface-sunken">
          <div className="absolute inset-y-0 left-0 w-1/3 rounded-tag bg-type-internship" />
        </div>
        <div className="mt-2 flex justify-between font-mono text-caption text-fg-subtle tabular-nums">
          <span>Opened 2h ago</span>
          <span>Closes 28 Nov, in 16 days</span>
        </div>
      </div>
    </figure>
  );
}

function WhyYou() {
  return (
    <section className={`${frame} border-t py-24 md:py-32`}>
      <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
        <div className="lg:col-span-5">
          <Heading size="headline" className="max-w-headline">
            Every match says why.
          </Heading>
          <ol className="mt-10 flex flex-col">
            {WHY.map((w) => (
              <li key={w.title} className="border-t border-line py-5">
                <div>
                  <Text weight="medium">{w.title}</Text>
                  <Text tone="subtle" className="mt-1">
                    {w.body}
                  </Text>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="on-brand relative isolate overflow-hidden rounded-card bg-surface-inverse p-6 sm:p-12 lg:col-span-7">
          <Image
            src="/art/athens-dither.png"
            alt=""
            fill
            unoptimized
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="art-pixel -z-10 object-cover"
          />
          <div className="mx-auto max-w-md">
            <ExampleMatch />
          </div>
        </div>
      </div>
    </section>
  );
}

function WhereWeLook() {
  return (
    <section className="mx-auto max-w-page border-x border-t border-line">
      <div className="grid gap-6 px-6 pt-24 md:px-10 md:pt-32 lg:grid-cols-12 lg:items-end">
        <Heading size="headline" className="max-w-headline lg:col-span-7">
          Straight from employers' job boards.
        </Heading>
        <Text size="lead" tone="subtle" className="max-w-md lg:col-span-5 lg:justify-self-end">
          Never LinkedIn or Indeed. Today that's tech and quant firms, including:
        </Text>
      </div>
      <ul className="mt-14 grid grid-cols-2 border-t border-line sm:grid-cols-4 lg:grid-cols-8">
        {EMPLOYERS.map((name) => (
          <li
            key={name}
            className="flex h-16 items-center justify-center border-r border-b border-line px-3 text-center font-display text-heading"
          >
            {name}
          </li>
        ))}
      </ul>
      <div className="px-6 pt-6 pb-24 md:px-10 md:pb-32">
        <Text tone="subtle" measure>
          Banks, the Big 4 and asset managers, where most first-year spring weeks are, come next.
        </Text>
      </div>
    </section>
  );
}

function Privacy() {
  return (
    <section className={`${frame} border-t py-24 md:py-32`}>
      <div className="grid gap-12 lg:grid-cols-12">
        <Heading size="headline" className="max-w-headline lg:col-span-5">
          Your CV stays yours.
        </Heading>
        <div className="grid gap-10 sm:grid-cols-2 lg:col-span-7">
          {[
            { title: "What we do", items: KEEPS, icon: true },
            { title: "What we never do", items: NEVER, icon: false },
          ].map((group) => (
            <div key={group.title}>
              <Heading as="h3" size="heading">
                {group.title}
              </Heading>
              <ul className="mt-4 flex flex-col">
                {group.items.map((t) => (
                  <li key={t} className="flex gap-3 border-t border-line py-3">
                    {group.icon && <Icon name="check" className="mt-1 shrink-0 text-fg-link" />}
                    <Text tone="subtle">{t}</Text>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Close() {
  return (
    <footer className="on-brand relative isolate overflow-hidden bg-surface-brand text-fg-on-brand">
      <div className={`${page} flex flex-col items-center pt-24 text-center md:pt-32`}>
        <Mark className="h-10 text-fg-on-brand motion-safe:animate-swim" />
        <Heading size="display" tone="on-brand" className="mt-8 max-w-hero">
          Hear about the next one first.
        </Heading>
        <Text size="lead" tone="on-brand" className="mt-5 max-w-md">
          Drop your CV and see what's open for you today.
        </Text>
        <a
          href="#start"
          className={buttonClasses({ variant: "go", size: "lg", icon: true, className: "mt-8" })}
        >
          <Icon name="upload" stroke={2} />
          Find my matches
        </a>
      </div>
      <div className="art-rise relative -mt-8 aspect-video w-full md:-mt-16 md:aspect-21/9">
        <Image src="/art/wivenhoe.jpg" alt="" fill unoptimized className="object-cover object-bottom" />
      </div>
      <div className="bg-surface-brand-deep">
        <div className={`${page} flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between`}>
          <Lockup className="text-body" />
          <Meta tone="on-brand-subtle" weight="regular">
            Paintings: John Constable, Wivenhoe Park, Essex (1816). Raphael, The School of Athens (1509–11).
            Both public domain.
          </Meta>
        </div>
      </div>
    </footer>
  );
}

export default async function Home() {
  const board = await getOpenBoard();
  const now = Date.now();
  return (
    <>
      <Hero board={board} />
      <main>
        {board && <OpenNow board={board} now={now} />}
        <WhyYou />
        <WhereWeLook />
        <Privacy />
      </main>
      <Close />
    </>
  );
}
