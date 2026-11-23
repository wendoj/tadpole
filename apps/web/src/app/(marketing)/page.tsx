import { Effect, Effects } from "@animate-ui/react/primitives/effects/effect";
import { CountingNumber } from "@animate-ui/react/primitives/texts/counting-number";
import Link from "next/link";
import type { ReactNode } from "react";
import { placeNames } from "@/components/app/match-card";
import { StartForm } from "@/components/app/start-form";
import { Lockup } from "@/components/brand/mark";
import { DitherField } from "@/components/marketing/dither-field";
import { HandNote } from "@/components/marketing/hand-note";
import { OpenBoard } from "@/components/marketing/open-board";
import { SiteNav } from "@/components/marketing/site-nav";
import { buttonClasses, cx, Heading, Icon, type IconName, Meta, Text } from "@/components/ui";
import { type OpenBoard as Board, type BoardRow, getOpenBoard } from "@/lib/board";
import { atsName, deadlineText, opened, updatedAgo } from "@/lib/kinds";

export const revalidate = 600;

// Who each family is for comes from PRODUCT.md, "Users".
const FAMILIES: { title: string; who: string; types: string[] }[] = [
  { title: "Spring weeks", who: "First years", types: ["spring_week"] },
  { title: "Internships", who: "Penultimate years", types: ["summer_internship", "off_cycle_internship"] },
  { title: "Placements", who: "A year in industry", types: ["placement"] },
  { title: "Graduate schemes", who: "Finalists and graduates", types: ["graduate_scheme"] },
];

// Illustrative matches for the product frame, marked "Example" in its chrome. Employers are left
// unnamed so nothing reads as a real listing or an endorsement.
const EXAMPLES = [
  {
    title: "Software Engineering Intern",
    where: "A trading firm · London",
    fit: 92,
    why: "You've built a Python service that handles payments, and this team writes Python every day.",
    cv: "Built a Python service that reconciles card payments",
    when: "Closes 28 Nov, in 16 days",
  },
  {
    title: "Graduate Data Analyst",
    where: "A retail bank · Edinburgh",
    fit: 84,
    why: "Your dissertation queried 2 million rows in SQL, and this team reports from SQL every day.",
    cv: "Analysed 2M card transactions in PostgreSQL",
    when: "Rolling, apply early",
  },
];

// Shown only in the hero's tilted card, so the matches frame below doesn't repeat it.
const PEEK = {
  title: "Spring Week, Technology",
  where: "An asset manager · London",
  fit: 78,
  why: "You're a first-year Computer Science student, which is who this week is for.",
  cv: "BSc Computer Science, first year",
  when: "Closes 3 Jan, in 52 days",
};

const STEPS = [
  { title: "Drop your CV", body: "A PDF up to 5 MB. Your name, email and phone number are removed first." },
  { title: "Check four things", body: "Your year, graduation date, right to work and where you want to be." },
  {
    title: "See what fits",
    body: "Open roles ranked for you, each with the reason it fits and the date it closes.",
  },
];

// Answers restate PRODUCT.md and the claims made elsewhere on this page; nothing new is promised here.
const FAQ = [
  { q: "Is it free?", a: "Yes. Drop your CV and see your matches without making an account." },
  {
    q: "What happens to my CV?",
    a: "Your name, email and phone number are removed before the AI reads it. Without an account, your CV and matches are deleted after 7 days. With one, you can download or delete everything from settings.",
  },
  {
    q: "Where do the roles come from?",
    a: "Employers' own job boards, which we check several times a day. Never LinkedIn or Indeed, and never a listing copied from another site.",
  },
  {
    q: "Do you apply for me?",
    a: "No. Every match links to the employer's own application form, and nothing is sent without you.",
  },
  {
    q: "Why are there so few spring weeks?",
    a: "Most spring weeks are run by banks, the Big 4 and asset managers, which we don't cover yet. They come next.",
  },
  {
    q: "Who is it for?",
    a: "UK university students and recent graduates aged 18 and over, looking for spring weeks, internships, placements and graduate schemes.",
  },
];

const pad = "px-6 md:px-12";
// A band between the page's vertical rails, with square handles where its top edge meets them.
const band = `rail-cut ${pad} py-20 md:py-28`;
const line = { slide: { offset: 16 }, blur: { initialBlur: 2 }, fade: true } as const;

function familyCount(board: Board, types: string[]) {
  return types.reduce((n, t) => n + (board.byType[t] ?? 0), 0);
}

function WindowChrome({ title, note }: { title: string; note?: string }) {
  return (
    <div className="flex h-10 items-center gap-3 border-b border-line px-4">
      <span className="flex gap-1.5" aria-hidden>
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
      </span>
      <span className="font-mono text-caption text-fg-subtle">{title}</span>
      {note && (
        <Meta tone="faint" weight="regular" className="ml-auto">
          {note}
        </Meta>
      )}
    </div>
  );
}

/** How fresh the list is, beside the action, from getOpenBoard(). */
function Updated({ board, now }: { board: Board | null; now: number }) {
  const ago = board ? updatedAgo(board.updatedAt, now) : null;
  return (
    <div className="mt-6 flex flex-col gap-1.5 text-label text-fg-subtle">
      <p className="flex items-center gap-2 tabular-nums">
        {ago && <span aria-hidden className="size-2 rounded-full bg-live" />}
        {board && ago ? `${board.total} roles, updated ${ago}` : "Checked several times a day"}
      </p>
    </div>
  );
}

/** "CV" set as a lime pill with the document icon, inside the heading (after Seline). */
function CvPill() {
  return (
    <span className="inline-pill bg-surface-highlight text-fg">
      <Icon name="doc" stroke={1.5} />
      CV
    </span>
  );
}

/** What a match looks like, at the foot of the intro column, level with the bottom of the upload panel. */
function PeekMatch() {
  const m = PEEK;
  return (
    <figure className="hidden w-full max-w-sm -rotate-2 rounded-card bg-surface-chrome p-5 shadow-float lg:block">
      <div className="flex items-baseline justify-between gap-4">
        <p className="truncate text-body font-medium text-fg">{m.title}</p>
        <p className="flex shrink-0 items-baseline gap-1">
          <span className="font-display text-heading text-fg tabular-nums">{m.fit}</span>
          <Meta as="span" tone="subtle" weight="regular">
            fit
          </Meta>
        </p>
      </div>
      <p className="mt-3 text-label text-fg-subtle">
        From your CV: <span className="rounded-tag bg-highlight px-1 py-0.5 text-fg">{m.cv}</span>
      </p>
      <Meta tone="faint" weight="regular" className="mt-3">
        Example
      </Meta>
    </figure>
  );
}

function Hero({ board, now }: { board: Board | null; now: number }) {
  return (
    <header className={`${pad} pt-14 pb-16 md:pt-20 lg:pb-24`}>
      <Heading as="h1" size="display" continuation="the day they open." className="max-w-5xl text-balance">
        Roles that fit your <CvPill />,
      </Heading>
      <div className="mt-8 grid gap-10 lg:mt-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
        <Effects holdDelay={100} delay={100} {...line} className="lg:col-span-5">
          <div className="flex h-full flex-col">
            <Text size="lead" tone="subtle" className="max-w-md">
              Internships, placements, spring weeks and graduate schemes, ranked against your CV. Free, with
              no account needed.
            </Text>
            <Updated board={board} now={now} />
            <div className="mt-12 flex flex-1 items-end pb-2 pl-2">
              <PeekMatch />
            </div>
          </div>
        </Effects>
        <Effect
          delay={250}
          slide={{ offset: 16 }}
          blur={{ initialBlur: 4 }}
          fade
          className="relative lg:col-span-7"
        >
          {/*
            Wide screens: the note sits above the panel and its arrow ends just right of the centred
            "Drop your CV here", whose midline is 203px below the panel top at every lg width.
          */}
          <HandNote direction="into" className="absolute -top-14 right-1/2 z-10 -mr-52 hidden lg:flex">
            start here
          </HandNote>
          <HandNote direction="down" className="mb-1 ml-6 lg:hidden">
            start here
          </HandNote>
          <div className="on-brand relative isolate overflow-hidden rounded-frame bg-surface-brand p-3 sm:p-6 lg:p-10">
            <DitherField />
            <section
              id="start"
              aria-label="Upload your CV"
              className="scroll-mt-24 overflow-hidden rounded-card bg-surface-chrome shadow-product"
            >
              <div className="p-4 sm:p-6">
                <StartForm siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} />
              </div>
            </section>
          </div>
        </Effect>
      </div>
    </header>
  );
}

function Figure({ n, delay = 0 }: { n: number; delay?: number }) {
  return <CountingNumber number={n} inView delay={delay} className="live-figure tabular-nums" />;
}

/** The live count, written as a sentence (after Seline's usage line), then who has the most open. */
function LiveNow({ board, now }: { board: Board; now: number }) {
  const families = FAMILIES.map((f) => ({ ...f, n: familyCount(board, f.types) })).filter((f) => f.n > 0);
  const newest = board.latest[0];
  return (
    <section className={band} aria-labelledby="live-now">
      <h2 id="live-now" className="sr-only">
        Open right now
      </h2>
      <p className="max-w-4xl font-display text-headline text-fg">
        Right now, <Figure n={board.total} /> roles from <Figure n={board.employers} delay={100} /> employers
        are open in the UK
        {families.map((f, i) => (
          <span key={f.title}>
            {i === 0 ? ": " : i === families.length - 1 ? " and " : ", "}
            <Figure n={f.n} delay={200 + i * 100} /> {f.title.toLowerCase()}
          </span>
        ))}
        .
      </p>
      {newest && (
        <p className="mt-6 text-label text-fg-subtle">The newest opened {opened(newest.firstSeenAt, now)}.</p>
      )}
      {board.topEmployers.length >= 6 && (
        <div className="mt-14">
          <Meta tone="subtle">Most open roles right now</Meta>
          <ul className="mt-4 grid grid-cols-2 border-t border-l border-line sm:grid-cols-3 lg:grid-cols-6">
            {board.topEmployers.map((e) => (
              <li
                key={e.name}
                className="flex min-h-24 flex-col justify-between gap-3 border-r border-b border-line p-4"
              >
                <span className="font-display text-body font-semibold text-fg-subtle">{e.name}</span>
                <span className="flex justify-between gap-2 font-mono text-caption text-fg-faint tabular-nums">
                  <span>{e.open} open</span>
                  <span>{atsName(e.ats)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function ProductFrame() {
  return (
    <section className={band}>
      <Heading size="headline" continuation="And points at the CV line behind it." className="max-w-3xl">
        Every match says why.
      </Heading>
      <figure className="mt-12 overflow-hidden rounded-card bg-surface-chrome shadow-product">
        <WindowChrome title="tadpole.work/matches" note="Example" />
        <div className="grid md:grid-cols-12">
          <aside className="hidden border-r border-line p-4 md:col-span-3 md:block" aria-hidden>
            <Lockup className="text-body" />
            <div className="mt-6 flex flex-col gap-1 text-label">
              <span className="flex items-center justify-between rounded-tag bg-surface-sunken px-2.5 py-1.5 font-medium text-fg">
                Matches <span className="tabular-nums text-fg-subtle">{EXAMPLES.length}</span>
              </span>
              <span className="px-2.5 py-1.5 text-fg-subtle">Saved</span>
              <span className="px-2.5 py-1.5 text-fg-subtle">Settings</span>
            </div>
          </aside>
          <ul className="divide-y divide-line md:col-span-9">
            {EXAMPLES.map((m) => (
              <li key={m.title} className="flex flex-col gap-4 p-5 sm:flex-row sm:gap-8 sm:p-6">
                <div className="min-w-0 flex-1">
                  <Heading as="p" size="heading">
                    {m.title}
                  </Heading>
                  <Meta tone="subtle" weight="regular" className="mt-0.5">
                    {m.where}
                  </Meta>
                  <Text className="mt-3">{m.why}</Text>
                  <p className="mt-2 text-label text-fg-subtle">
                    From your CV:{" "}
                    <span className="rounded-tag bg-highlight px-1.5 py-0.5 text-fg">{m.cv}</span>
                  </p>
                </div>
                <div className="flex shrink-0 items-baseline justify-between gap-4 sm:w-40 sm:flex-col sm:items-end sm:justify-start">
                  <p className="flex items-baseline gap-1.5">
                    <span className="font-display text-title text-fg tabular-nums">{m.fit}</span>
                    <Meta as="span" tone="subtle" weight="regular">
                      fit
                    </Meta>
                  </p>
                  <p className="font-mono text-caption text-fg-subtle tabular-nums sm:text-right">{m.when}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </figure>
      {/* After Seline's "our killer feature" note: points up at the last match's CV line. */}
      <div className="relative z-10 -mt-7 hidden md:grid md:grid-cols-12">
        <HandNote direction="up" className="md:col-start-4 md:pl-36">
          the line that earned it
        </HandNote>
      </div>
    </section>
  );
}

function Card({
  icon,
  title,
  body,
  tilt = false,
  children,
}: {
  icon: IconName;
  /** One card in the grid sits slightly askew, after Seline's bento. */
  tilt?: boolean;
  title: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <li
      className={cx(
        "feature-card group flex flex-col overflow-hidden rounded-card bg-surface-raised ring-1 ring-line hover:shadow-float hover:ring-line-strong",
        tilt && "md:-rotate-1",
      )}
    >
      <div className="p-6 pb-0 sm:p-8 sm:pb-0">
        <span
          className="flex size-10 items-center justify-center rounded-shell bg-surface-tint text-fg-link transition-colors duration-micro group-hover:bg-surface-brand group-hover:text-fg-on-brand"
          aria-hidden
        >
          <Icon name={icon} className="size-5" />
        </span>
        <Heading as="h3" size="card-title" className="mt-5">
          {title}
        </Heading>
        <Text tone="subtle" className="mt-2 max-w-md">
          {body}
        </Text>
      </div>
      <div className="mt-8 flex flex-1 items-end px-6 pb-6 sm:px-8 sm:pb-8">{children}</div>
    </li>
  );
}

function ClosingList({ rows, now }: { rows: BoardRow[]; now: number }) {
  return (
    <ul className="w-full divide-y divide-line rounded-panel bg-surface-chrome ring-1 ring-line">
      {rows.map((r) => (
        <li key={r.id} className="flex items-baseline justify-between gap-4 px-4 py-3">
          <span className="min-w-0">
            <span className="block truncate text-body-sm font-medium text-fg">{r.title}</span>
            <span className="block truncate text-caption text-fg-subtle">
              {r.company}
              {placeNames(r.locations, 1)[0] ? ` · ${placeNames(r.locations, 1)[0]}` : ""}
            </span>
          </span>
          <span className="shrink-0 font-mono text-caption text-fg tabular-nums">
            {r.closesAt ? deadlineText(r.closesAt, r.rolling, new Date(now)).replace(/^Closes /, "") : ""}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Redacted({ label, width }: { label: string; width: string }) {
  return (
    <span className="flex items-center gap-3">
      <span className={`h-3 rounded-sm bg-fg ${width}`} aria-hidden />
      <span className="font-mono text-caption text-fg-faint line-through">{label}</span>
    </span>
  );
}

function Details({ board, now }: { board: Board | null; now: number }) {
  return (
    <section className={band}>
      <Heading size="headline" continuation="Before you spend an evening on it." className="max-w-3xl">
        What to know.
      </Heading>
      <ul className="mt-12 grid gap-3 md:grid-cols-2">
        <Card
          tilt
          icon="cap"
          title="Only roles you can apply for"
          body="Tell us your year and graduation date, and we leave out everything you're not eligible for."
        >
          <ul className="w-full divide-y divide-line rounded-panel bg-surface-chrome ring-1 ring-line">
            {FAMILIES.map((f) => {
              const n = board ? familyCount(board, f.types) : null;
              return (
                <li key={f.title} className="flex items-baseline justify-between gap-4 px-4 py-3">
                  <span>
                    <span className="block text-body-sm font-medium text-fg">{f.title}</span>
                    <span className="block text-caption text-fg-subtle">{f.who}</span>
                  </span>
                  {n !== null && (
                    <span className="font-mono text-caption text-fg-subtle tabular-nums">
                      {n > 0 ? `${n} open` : "None yet"}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
        <Card
          icon="clock"
          title="Every deadline in plain sight"
          body="Matches are ranked by fit, and the date each one closes sits on the same line. These close soonest."
        >
          {board && board.closingSoon.length > 0 ? (
            <ClosingList rows={board.closingSoon} now={now} />
          ) : (
            <Text tone="subtle">Closing dates show here once roles with a date are open.</Text>
          )}
        </Card>
        <Card
          icon="lock"
          title="Your name never reaches the AI"
          body="We remove your name, email and phone number before the AI reads your CV. Without an account, everything is deleted after 7 days."
        >
          <div className="w-full rounded-panel bg-surface-chrome p-5 ring-1 ring-line">
            <div className="flex flex-col gap-2.5">
              <Redacted label="Name" width="w-32" />
              <Redacted label="Email" width="w-44" />
              <Redacted label="Phone" width="w-24" />
            </div>
            <div className="mt-5 border-t border-line pt-4">
              <Meta tone="subtle" weight="regular">
                What the AI reads
              </Meta>
              <p className="mt-1 text-body-sm text-fg">Education, experience, projects and skills.</p>
            </div>
          </div>
        </Card>
        <Card
          icon="arrow-right"
          title="You apply on the employer's site"
          body="Each match links to the employer's own form. Nothing is sent without you, and no listing comes from LinkedIn or Indeed."
        >
          <div className="flex w-full items-center justify-between gap-4 rounded-panel bg-surface-chrome p-4 ring-1 ring-line">
            <span className="min-w-0">
              <span className="block truncate text-body-sm font-medium text-fg">
                Software Engineering Intern
              </span>
              <span className="block text-caption text-fg-subtle">Opens the employer's application form</span>
            </span>
            <span aria-hidden className={buttonClasses({ variant: "primary" })}>
              Apply
              <Icon name="arrow-right" />
            </span>
          </div>
        </Card>
      </ul>
    </section>
  );
}

function OpenNow({ board, now }: { board: Board; now: number }) {
  return (
    <section id="open" className={`${band} scroll-mt-16`}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <Heading size="headline" continuation="From employers' own job boards." className="max-w-3xl">
          The newest roles.
        </Heading>
      </div>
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

function Steps() {
  return (
    <section className={band}>
      <Heading size="headline" continuation="About two minutes, start to finish." className="max-w-3xl">
        How it works.
      </Heading>
      <ol className="mt-12 grid border-t border-line md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li
            key={s.title}
            className="border-b border-line py-6 md:border-b-0 md:border-l md:px-6 md:first:border-l-0 md:first:pl-0"
          >
            <span className="font-mono text-caption text-fg-link tabular-nums">0{i + 1}</span>
            <Heading as="h3" size="card-title" className="mt-6">
              {s.title}
            </Heading>
            <Text tone="subtle" className="mt-2">
              {s.body}
            </Text>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Questions() {
  return (
    <section className={band}>
      <div className="grid gap-10 lg:grid-cols-3">
        <Heading size="headline" continuation="Asked before you upload." className="max-w-md">
          Questions.
        </Heading>
        <div className="border-b border-line lg:col-span-2">
          {FAQ.map((f) => (
            <details key={f.q} className="faq group border-t border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-body font-medium text-fg [&::-webkit-details-marker]:hidden">
                {f.q}
                <Icon
                  name="plus"
                  className="shrink-0 text-fg-subtle transition-transform duration-micro ease-swap group-open:rotate-45"
                />
              </summary>
              <div className="pb-5">
                <Text tone="subtle" measure>
                  {f.a}
                </Text>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Close() {
  return (
    <footer className="rail-cut">
      <div className={`${pad} py-6`}>
        <div className="on-brand relative isolate overflow-hidden rounded-frame bg-surface-brand px-6 py-16 sm:px-12 md:py-24">
          <DitherField />
          <Heading
            size="display"
            tone="on-brand"
            continuation="See what's open for you."
            className="max-w-5xl"
          >
            Hear about the next one first.
          </Heading>
          <div className="mt-10">
            <a href="#start" className={buttonClasses({ variant: "light", size: "lg", icon: true })}>
              <Icon name="upload" />
              Drop your CV
            </a>
          </div>
        </div>
      </div>
      <div className={`${pad} flex flex-col gap-2 py-6 sm:flex-row sm:items-center sm:justify-between`}>
        <Lockup className="text-body" />
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Meta tone="subtle" weight="regular">
            Jobs from employers' own job boards only.
          </Meta>
          <Link href="/privacy" className="text-label text-fg-subtle hover:text-fg">
            Privacy
          </Link>
          <Link href="/terms" className="text-label text-fg-subtle hover:text-fg">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default async function Home() {
  const board = await getOpenBoard();
  const now = Date.now();
  return (
    <div className="bg-surface-page text-fg">
      <SiteNav />
      <div className="mx-auto max-w-6xl md:border-x md:border-line">
        <Hero board={board} now={now} />
        {/* The sticky nav reveals its Drop your CV once this marker passes under it. */}
        <div id="hero-end" aria-hidden />
        <main>
          {board && <LiveNow board={board} now={now} />}
          <ProductFrame />
          <Details board={board} now={now} />
          {board && <OpenNow board={board} now={now} />}
          <Steps />
          <Questions />
        </main>
        <Close />
      </div>
    </div>
  );
}
