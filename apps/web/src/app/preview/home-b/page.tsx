import Link from "next/link";
import { StartForm } from "@/components/app/start-form";
import { Lockup, Mark } from "@/components/brand/mark";
import { OpenBoard } from "@/components/marketing/open-board";
import { PondWindow } from "@/components/marketing/pond-window";
import {
  buttonClasses,
  cx,
  Heading,
  Icon,
  kindFg,
  kindSurface,
  Meta,
  type OpportunityKind,
  Text,
  TypeChip,
} from "@/components/ui";
import { type OpenBoard as Board, getOpenBoard } from "@/lib/board";

export const metadata = { title: "Landing, paper direction" };
export const revalidate = 600;

// Who each family is for comes from PRODUCT.md, "Users".
const FAMILIES: { kind: OpportunityKind; title: string; who: string; types: string[]; empty: string }[] = [
  {
    kind: "spring-week",
    title: "Spring weeks",
    who: "First years",
    types: ["spring_week"],
    empty: "Arriving with the banks and the Big 4.",
  },
  {
    kind: "internship",
    title: "Internships",
    who: "Penultimate years",
    types: ["summer_internship", "off_cycle_internship"],
    empty: "None open right now.",
  },
  {
    kind: "placement",
    title: "Placements",
    who: "A year in industry",
    types: ["placement"],
    empty: "None open right now.",
  },
  {
    kind: "graduate",
    title: "Graduate schemes",
    who: "Finalists and graduates",
    types: ["graduate_scheme"],
    empty: "None open right now.",
  },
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

function Nav() {
  return (
    <nav className={`${container} flex h-16 items-center justify-between`}>
      <Link href="/" className="flex items-center text-fg no-underline" aria-label="tadpole home">
        <Lockup className="text-heading" />
      </Link>
      <div className="flex items-center gap-1">
        <Link
          href="/login"
          className={buttonClasses({ variant: "secondary", className: "border-transparent bg-transparent" })}
        >
          Sign in
        </Link>
        <a href="#start" className={buttonClasses({ variant: "primary" })}>
          Find my matches
        </a>
      </div>
    </nav>
  );
}

function Hero({ board }: { board: Board | null }) {
  return (
    <header>
      <Nav />
      <div className={`${container} grid gap-8 pt-14 md:pt-24 lg:grid-cols-12 lg:items-end`}>
        <Heading as="h1" size="display" className="lg:col-span-9">
          Roles that fit your CV, the day they open.
        </Heading>
        <div className="lg:col-span-3 lg:pb-2">
          <Text size="lead" tone="subtle">
            Internships, placements, spring weeks and graduate schemes, ranked against your CV, with the
            reason each one fits and the date it closes. Free, and no account needed.
          </Text>
          {board && (
            <p className="mt-5 flex items-start gap-2 text-label font-medium text-fg tabular-nums">
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-type-graduate" aria-hidden />
              <span>
                {board.total} UK early-careers roles open now, from {board.employers} employers' own job
                boards.
              </span>
            </p>
          )}
        </div>
      </div>
      <div className={`${container} mt-12 pb-8 md:mt-16`}>
        <div className="relative">
          <PondWindow className="aspect-4/3 rounded-card sm:aspect-video lg:aspect-21/9" />
          <p className="absolute top-3 left-3 rounded-tag bg-surface-raised/90 px-2.5 py-1 text-caption text-fg-subtle backdrop-blur-sm">
            John Constable, <span className="italic">Wivenhoe Park, Essex</span>, 1816
          </p>
          <section
            id="start"
            aria-label="Upload your CV"
            className="relative mx-3 -mt-24 scroll-mt-8 rounded-card bg-surface-raised p-3 shadow-2xl shadow-surface-inverse/20 ring-1 ring-line sm:mx-8 lg:absolute lg:top-1/2 lg:right-8 lg:mx-0 lg:mt-0 lg:w-md lg:-translate-y-1/2"
          >
            <StartForm siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} />
          </section>
        </div>
      </div>
    </header>
  );
}

function Families({ board }: { board: Board | null }) {
  return (
    <section className={`${container} py-24 md:py-32`}>
      <div className="grid gap-6 md:grid-cols-2 md:items-end">
        <Heading size="headline" className="max-w-headline">
          Whatever year you're in.
        </Heading>
        <Text size="lead" tone="subtle" className="max-w-md md:justify-self-end">
          Tell us your year and graduation date, and we only show roles you can actually apply for.
        </Text>
      </div>
      <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {FAMILIES.map((f) => {
          const count = board ? f.types.reduce((n, t) => n + (board.byType[t] ?? 0), 0) : null;
          return (
            <li
              key={f.kind}
              className={cx("flex min-h-64 flex-col justify-between rounded-card p-5", kindSurface[f.kind])}
            >
              <div>
                <p className={cx("text-label font-medium", kindFg[f.kind])}>{f.who}</p>
                <Heading as="h3" size="card-title" className="mt-1">
                  {f.title}
                </Heading>
              </div>
              <div>
                {count !== null && count > 0 ? (
                  <>
                    <p className="font-display text-headline tabular-nums">{count}</p>
                    <Meta tone="subtle" weight="regular">
                      open now
                    </Meta>
                  </>
                ) : (
                  <Text size="body-sm" tone="subtle">
                    {f.empty}
                  </Text>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function OpenNow({ board, now }: { board: Board; now: number }) {
  return (
    <section className="bg-surface-sunken py-24 md:py-32">
      <div className={container}>
        <div className="grid gap-6 md:grid-cols-2 md:items-end">
          <Heading size="headline" className="max-w-headline">
            Open right now.
          </Heading>
          <Text size="lead" tone="subtle" className="max-w-md md:justify-self-end">
            The newest roles from employers' own job boards, checked several times a day.
          </Text>
        </div>
        <div className="mt-12">
          <OpenBoard rows={board.latest} byType={board.byType} total={board.total} now={now} />
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <Meta tone="subtle" weight="regular" className="tabular-nums">
            The newest {Math.min(8, board.latest.length)} of {board.total}. Banks, the Big 4 and asset
            managers come next.
          </Meta>
          <a href="#start" className={buttonClasses({ variant: "primary", size: "lg", icon: true })}>
            <Icon name="upload" />
            Rank these for my CV
          </a>
        </div>
      </div>
    </section>
  );
}

function WhyYou() {
  return (
    <section className={`${container} py-24 md:py-32`}>
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
        <div>
          <Heading size="headline" className="max-w-headline">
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
        <div className="rounded-card bg-type-spring-week-surface p-6 sm:p-12">
          <figure className="rounded-card bg-surface-raised p-6 shadow-2xl shadow-surface-inverse/10 ring-1 ring-line">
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
                <span className="rounded-tag bg-highlight px-1.5 py-0.5 text-fg">
                  Built a Python service that reconciles card payments
                </span>
              </Meta>
            </div>
            <div className="mt-5 flex justify-between border-t border-line pt-4 font-mono text-caption text-fg-subtle tabular-nums">
              <span>Opened 2h ago</span>
              <span>Closes 28 Nov, in 16 days</span>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}

function Privacy() {
  return (
    <section className={`${container} pb-24 md:pb-32`}>
      <div className="grid gap-10 rounded-card bg-surface-sunken p-6 sm:p-10 lg:grid-cols-2">
        <Heading size="headline" className="max-w-headline">
          Your CV stays yours.
        </Heading>
        <ul className="flex flex-col">
          {KEEPS.map((t) => (
            <li key={t} className="flex gap-3 border-t border-line py-3 first:border-t-0 first:pt-0">
              <Icon name="check" className="mt-1 shrink-0 text-fg-link" />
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
    <footer className="bg-surface-inverse text-fg-inverse">
      <div className={`${container} flex flex-col items-center py-24 text-center md:py-32`}>
        <Mark className="h-12 text-type-spring-week motion-safe:animate-swim" />
        <Heading size="display" className="mt-8 max-w-3xl text-fg-inverse">
          Hear about the next one first.
        </Heading>
        <a
          href="#start"
          className={buttonClasses({ variant: "light", size: "lg", icon: true, className: "mt-10" })}
        >
          <Icon name="upload" />
          Find my matches
        </a>
      </div>
      <div
        className={`${container} flex flex-col gap-2 border-t border-line-on-brand py-6 sm:flex-row sm:justify-between`}
      >
        <Lockup className="text-body" />
        <Meta tone="on-brand-subtle" weight="regular">
          Jobs from employers' own job boards only.
        </Meta>
      </div>
    </footer>
  );
}

export default async function HomeB() {
  const board = await getOpenBoard();
  const now = Date.now();
  return (
    <div className="world-paper bg-surface-page text-fg">
      <Hero board={board} />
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
