import Link from "next/link";
import { placeNames } from "@/components/app/match-card";
import { StartForm } from "@/components/app/start-form";
import { Lockup } from "@/components/brand/mark";
import { LineGrid } from "@/components/marketing/line-grid";
import { OpenBoard } from "@/components/marketing/open-board";
import { PondWindow } from "@/components/marketing/pond-window";
import {
  buttonClasses,
  Heading,
  Icon,
  Meta,
  type OpportunityKind,
  Text,
  TypeChip,
  TypeSwatch,
} from "@/components/ui";
import { type OpenBoard as Board, getOpenBoard } from "@/lib/board";
import { kindOf, opened } from "@/lib/kinds";

export const revalidate = 600;

// Who each family is for comes from PRODUCT.md, "Users".
const FAMILIES: { kind: OpportunityKind; title: string; who: string; types: string[] }[] = [
  { kind: "spring-week", title: "Spring weeks", who: "First years", types: ["spring_week"] },
  {
    kind: "internship",
    title: "Internships",
    who: "Penultimate years",
    types: ["summer_internship", "off_cycle_internship"],
  },
  { kind: "placement", title: "Placements", who: "A year in industry", types: ["placement"] },
  { kind: "graduate", title: "Graduate schemes", who: "Finalists and graduates", types: ["graduate_scheme"] },
];

const WHY = [
  {
    title: "A reason you can use",
    body: "Each role points at the CV line that earned it, so you know what to lead with.",
  },
  { title: "Every deadline on one line", body: "Ranked by fit, with what closes first in plain sight." },
  {
    title: "Apply on the employer's site",
    body: "We send you to the real form. Nothing is sent without you.",
  },
];

const KEEPS = [
  "Your name, email and phone number never reach the AI that reads your CV.",
  "Without an account, everything is deleted after 7 days.",
  "Download or delete your data whenever you like.",
  "We never apply for you, share your CV, or copy listings from LinkedIn or Indeed.",
];

const container = "mx-auto max-w-6xl px-6 md:px-10";
const section = `${container} py-20 md:py-24`;

function Nav() {
  return (
    <nav className={`${container} flex h-16 items-center justify-between`}>
      <Link href="/" className="flex items-center text-fg no-underline" aria-label="tadpole home">
        <Lockup className="text-heading" />
      </Link>
      <div className="flex items-center gap-1">
        <Link href="/login" className={buttonClasses({ variant: "ghost" })}>
          Sign in
        </Link>
        <a href="#start" className={buttonClasses({ variant: "primary" })}>
          Find my matches
        </a>
      </div>
    </nav>
  );
}

function WindowChrome({ title }: { title: string }) {
  return (
    <div className="flex h-10 items-center gap-3 border-b border-line px-4">
      <span className="flex gap-1.5" aria-hidden>
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
      </span>
      <span className="font-mono text-caption text-fg-subtle">{title}</span>
    </div>
  );
}

function LivePeek({ board, now }: { board: Board; now: number }) {
  return (
    <div className="flex flex-col">
      <div className="flex items-baseline justify-between gap-3 px-1">
        <Meta>Open right now</Meta>
        <Meta tone="faint" weight="regular" className="tabular-nums">
          {board.total} in the UK
        </Meta>
      </div>
      <ul className="mt-3 flex flex-col divide-y divide-line rounded-panel ring-1 ring-line">
        {board.latest.slice(0, 4).map((r) => (
          <li key={r.id} className="flex items-start gap-3 px-3.5 py-3">
            <TypeSwatch kind={kindOf(r.opportunityType)} shape="dot" decorative className="mt-1.5" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-body-sm font-medium text-fg">{r.title}</p>
              <p className="truncate text-caption text-fg-subtle">
                {r.company}
                {placeNames(r.locations, 1)[0] ? ` · ${placeNames(r.locations, 1)[0]}` : ""}
              </p>
            </div>
            <span className="shrink-0 font-mono text-caption text-fg-faint tabular-nums">
              {opened(r.firstSeenAt, now)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Hero({ board, now }: { board: Board | null; now: number }) {
  return (
    <header className="relative isolate overflow-hidden">
      <LineGrid className="top-0 right-0 -z-10 h-160 w-3/5" />
      <Nav />
      <div className={`${container} pt-16 md:pt-28`}>
        <Heading as="h1" size="display" continuation="the day they open." className="max-w-3xl">
          Roles that fit your CV,
        </Heading>
        <Text size="lead" tone="subtle" className="mt-6 max-w-xl">
          Internships, placements, spring weeks and graduate schemes, ranked against your CV, with the reason
          each one fits and the date it closes. Free, and no account needed.
        </Text>
        <div className="mt-8 flex flex-wrap items-center gap-2">
          <a href="#start" className={buttonClasses({ variant: "primary", size: "lg", icon: true })}>
            <Icon name="upload" />
            Drop your CV
          </a>
          <a href="#open" className={buttonClasses({ variant: "ghost", size: "lg" })}>
            See what's open
            <Icon name="arrow-right" />
          </a>
        </div>
      </div>
      <div className={`${container} mt-14 md:mt-20`}>
        <div className="relative overflow-hidden rounded-frame">
          <div className="absolute inset-0">
            <PondWindow className="h-full" />
          </div>
          <div className="relative px-3 py-8 sm:px-10 sm:py-14 lg:px-16 lg:py-20">
            <section
              id="start"
              aria-label="Upload your CV"
              className="mx-auto max-w-4xl scroll-mt-8 overflow-hidden rounded-shell bg-surface-chrome shadow-product"
            >
              <WindowChrome title="tadpole.work/start" />
              <div className="grid grid-cols-1 gap-6 p-4 sm:p-6 md:grid-cols-5">
                <div className="min-w-0 md:col-span-3">
                  <StartForm siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} />
                </div>
                <div className="min-w-0 md:col-span-2">
                  {board ? (
                    <LivePeek board={board} now={now} />
                  ) : (
                    <Text size="body-sm" tone="subtle">
                      We check employers' own job boards several times a day.
                    </Text>
                  )}
                </div>
              </div>
            </section>
          </div>
          <p className="absolute bottom-3 left-3 rounded-tag bg-surface-raised/90 px-2.5 py-1 text-caption text-fg-subtle backdrop-blur-sm">
            John Constable, <span className="italic">Wivenhoe Park, Essex</span>, 1816
          </p>
        </div>
      </div>
    </header>
  );
}

function Families({ board }: { board: Board | null }) {
  return (
    <section className={section}>
      <Heading size="headline" continuation="Only roles you can apply for." className="max-w-2xl">
        Whatever year you're in.
      </Heading>
      <Text size="lead" tone="subtle" className="mt-5 max-w-xl">
        Tell us your year and graduation date, and we filter out everything you're not eligible for.
      </Text>
      <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {FAMILIES.map((f) => {
          const count = board ? f.types.reduce((n, t) => n + (board.byType[t] ?? 0), 0) : null;
          return (
            <li
              key={f.kind}
              className="flex flex-col justify-between gap-6 sm:min-h-44 rounded-panel bg-surface-raised p-4 ring-1 ring-line sm:p-5"
            >
              <div>
                <TypeChip kind={f.kind} label={f.who} />
                <Heading as="h3" size="card-title" className="mt-3">
                  {f.title}
                </Heading>
              </div>
              {count !== null && (
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-display text-title tabular-nums">{count}</p>
                  {count > 0 ? (
                    <Meta tone="subtle" weight="regular">
                      open now
                    </Meta>
                  ) : (
                    <a
                      href="#start"
                      className="text-label font-medium text-fg underline-offset-4 hover:underline"
                    >
                      Hear first
                    </a>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function OpenNow({ board, now }: { board: Board; now: number }) {
  return (
    <section id="open" className={`${section} scroll-mt-4`}>
      <Heading size="headline" continuation="Straight from employers' job boards." className="max-w-3xl">
        Open right now.
      </Heading>
      <Text size="lead" tone="subtle" className="mt-5 max-w-xl">
        We check them several times a day, so you hear about a role soon after it's posted. Never LinkedIn or
        Indeed.
      </Text>
      <div className="mt-12">
        <OpenBoard rows={board.latest} byType={board.byType} total={board.total} now={now} />
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <Meta tone="subtle" weight="regular" className="tabular-nums">
          The newest {Math.min(8, board.latest.length)} of {board.total}. Banks, the Big 4 and asset managers
          come next.
        </Meta>
        <a href="#start" className={buttonClasses({ variant: "primary", size: "lg", icon: true })}>
          <Icon name="upload" />
          Rank these for my CV
        </a>
      </div>
    </section>
  );
}

function WhyYou() {
  return (
    <section className={section}>
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
        <div>
          <Heading size="headline" continuation="And what to lead with." className="max-w-xl">
            Every match says why.
          </Heading>
          <ul className="mt-10 flex flex-col">
            {WHY.map((w) => (
              <li key={w.title} className="border-t border-line py-5">
                <Text weight="medium">{w.title}</Text>
                <Text tone="subtle" className="mt-1">
                  {w.body}
                </Text>
              </li>
            ))}
          </ul>
        </div>
        <figure className="overflow-hidden rounded-shell bg-surface-chrome shadow-product">
          <WindowChrome title="tadpole.work/matches" />
          <div className="p-6">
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
              <Meta weight="regular" className="mt-3">
                From your CV:{" "}
                <span className="rounded-sm bg-highlight px-1.5 py-0.5 text-fg">
                  Built a Python service that reconciles card payments
                </span>
              </Meta>
            </div>
            <div className="mt-5 flex justify-between border-t border-line pt-4 font-mono text-caption text-fg-subtle tabular-nums">
              <span>Opened 2h ago</span>
              <span>Closes 28 Nov, in 16 days</span>
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}

function Privacy() {
  return (
    <section className={section}>
      <div className="grid gap-10 rounded-shell bg-surface-raised p-6 ring-1 ring-line sm:p-10 lg:grid-cols-2">
        <Heading size="headline" continuation="Always." className="max-w-md">
          Your CV stays yours.
        </Heading>
        <ul className="flex flex-col">
          {KEEPS.map((t) => (
            <li key={t} className="flex gap-3 border-t border-line py-3 first:border-t-0 first:pt-0">
              <Icon name="check" className="mt-1 shrink-0" />
              <Text tone="subtle">{t}</Text>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Close() {
  return (
    <footer className="relative isolate overflow-hidden">
      <LineGrid className="right-0 bottom-0 -z-10 h-full w-1/2 rotate-180" />
      <div className={`${section} pb-24 md:pb-32`}>
        <Heading size="display" continuation="Drop your CV and see what's open." className="max-w-4xl">
          Hear about the next one first.
        </Heading>
        <div className="mt-10 flex flex-wrap items-center gap-2">
          <a href="#start" className={buttonClasses({ variant: "primary", size: "lg", icon: true })}>
            <Icon name="upload" />
            Find my matches
          </a>
          <Link href="/login" className={buttonClasses({ variant: "ghost", size: "lg" })}>
            Sign in
            <Icon name="arrow-right" />
          </Link>
        </div>
      </div>
      <div
        className={`${container} flex flex-col gap-2 border-t border-line py-6 sm:flex-row sm:justify-between`}
      >
        <Lockup className="text-body" />
        <Meta tone="subtle" weight="regular">
          Jobs from employers' own job boards only. Painting: John Constable, public domain.
        </Meta>
      </div>
    </footer>
  );
}

export default async function Home() {
  const board = await getOpenBoard();
  const now = Date.now();
  return (
    <div className="bg-surface-page text-fg">
      <Hero board={board} now={now} />
      <main>
        <Families board={board} />
        {board && <OpenNow board={board} now={now} />}
        <WhyYou />
        <Privacy />
      </main>
      <Close />
    </div>
  );
}
