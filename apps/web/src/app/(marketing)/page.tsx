import { Effect, Effects } from "@animate-ui/react/primitives/effects/effect";
import { CountingNumber } from "@animate-ui/react/primitives/texts/counting-number";
import { HighlightText } from "@animate-ui/react/primitives/texts/highlight";
import Link from "next/link";
import type { ReactElement } from "react";
import { StartForm } from "@/components/app/start-form";
import { Lockup } from "@/components/brand/mark";
import { LineGrid } from "@/components/marketing/line-grid";
import { OpenBoard } from "@/components/marketing/open-board";
import { buttonClasses, Heading, Icon, Meta, Text, TypeChip } from "@/components/ui";
import { type OpenBoard as Board, getOpenBoard } from "@/lib/board";

export const revalidate = 600;

// Who each family is for comes from PRODUCT.md, "Users".
const FAMILIES: { title: string; who: string; types: string[] }[] = [
  { title: "Spring weeks", who: "First years", types: ["spring_week"] },
  { title: "Internships", who: "Penultimate years", types: ["summer_internship", "off_cycle_internship"] },
  { title: "Placements", who: "A year in industry", types: ["placement"] },
  { title: "Graduate schemes", who: "Finalists and graduates", types: ["graduate_scheme"] },
];

// The same three steps /start shows beside the upload.
const STEPS = [
  { title: "We read your CV", body: "Your name, email and phone number are removed first." },
  { title: "You check four things", body: "Year, graduation date, right to work and where you want to be." },
  { title: "You see what fits", body: "Open roles ranked for you, each with the reason and the deadline." },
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

const container = "mx-auto max-w-6xl px-6 md:px-10";
const section = `${container} py-20 md:py-28`;

// Page-level entrance values from animate-ui's page recipe: lines rise 16px out of a 2px blur, surfaces out of 4px.
const line = { slide: { offset: 16 }, blur: { initialBlur: 2 }, fade: true } as const;
const surface = { slide: { offset: 16 }, blur: { initialBlur: 4 }, fade: true } as const;

function Reveal({ children, delay = 0 }: { children: ReactElement | ReactElement[]; delay?: number }) {
  return (
    <Effects inView holdDelay={100} delay={delay} {...line}>
      {children}
    </Effects>
  );
}

function SectionHead({
  title,
  continuation,
  lead,
  className,
}: {
  title: string;
  continuation: string;
  lead?: string;
  className?: string;
}) {
  return (
    <Reveal>
      {[
        <Heading key="h" size="headline" continuation={continuation} className={className ?? "max-w-3xl"}>
          {title}
        </Heading>,
        ...(lead
          ? [
              <Text key="l" size="lead" tone="subtle" className="mt-5 max-w-xl">
                {lead}
              </Text>,
            ]
          : []),
      ]}
    </Reveal>
  );
}

function Nav() {
  return (
    <nav className={`${container} flex h-16 items-center justify-between`}>
      <Link href="/" className="flex items-center text-fg no-underline" aria-label="tadpole home">
        <Lockup className="text-heading" />
      </Link>
      <Link href="/login" className={buttonClasses({ variant: "ghost" })}>
        Sign in
      </Link>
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

function Hero({ board }: { board: Board | null }) {
  return (
    <header>
      <Nav />
      <div
        className={`${container} grid gap-12 pt-12 pb-20 md:pt-20 lg:grid-cols-12 lg:items-center lg:gap-10`}
      >
        <div className="lg:col-span-7">
          {/* The heading is on first paint; only the sweep behind "your CV" animates. */}
          <Heading as="h1" size="display" continuation="the day they open.">
            Roles that fit{" "}
            <HighlightText
              text="your CV,"
              delay={400}
              transition={{ duration: 0.9, ease: [0.2, 0, 0, 1] }}
              className="highlight-sweep rounded-tag px-1"
            />
          </Heading>
          <Effects holdDelay={100} delay={100} {...line}>
            <Text size="lead" tone="subtle" className="mt-6 max-w-lg">
              Internships, placements, spring weeks and graduate schemes, ranked against your CV, with the
              reason each one fits and the date it closes. Free, and no account needed.
            </Text>
            {board ? (
              <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-label text-fg-subtle">
                <span className="flex items-baseline gap-1.5">
                  <CountingNumber
                    number={board.total}
                    className="font-display text-title text-fg tabular-nums"
                  />
                  open roles
                </span>
                <span className="flex items-baseline gap-1.5">
                  <CountingNumber
                    number={board.employers}
                    delay={100}
                    className="font-display text-title text-fg tabular-nums"
                  />
                  employers
                </span>
                <span className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-fg-ok" aria-hidden />
                  checked several times a day
                </span>
              </p>
            ) : (
              <p className="mt-8 text-label text-fg-subtle">Checked several times a day.</p>
            )}
          </Effects>
        </div>
        <Effect delay={300} {...surface} className="lg:col-span-5">
          <div className="on-brand relative isolate overflow-hidden rounded-frame bg-surface-brand p-3 sm:p-8 lg:p-6">
            <LineGrid onBrand className="top-0 right-0 -z-10 h-full w-full" />
            <section
              id="start"
              aria-label="Upload your CV"
              className="scroll-mt-8 overflow-hidden rounded-shell bg-surface-chrome shadow-product"
            >
              <WindowChrome title="tadpole.work/start" />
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

function OpenNow({ board, now }: { board: Board; now: number }) {
  return (
    <section id="open" className={`${section} scroll-mt-4`}>
      <SectionHead
        title="Open right now."
        continuation="Straight from employers' job boards."
        lead="We check them several times a day, so you hear about a role soon after it's posted. Never LinkedIn or Indeed."
      />
      <Effect inView {...surface} className="mt-12">
        <OpenBoard rows={board.latest} byType={board.byType} total={board.total} now={now} />
      </Effect>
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

function HowItWorks() {
  return (
    <section className={section}>
      <SectionHead title="Three steps." continuation="No account needed." />
      <ol className="mt-12 grid gap-3 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex">
            <Effect
              inView
              delay={i * 100}
              {...surface}
              className="flex flex-1 flex-col gap-10 rounded-panel bg-surface-raised p-6 ring-1 ring-line"
            >
              <span className="font-display text-title text-fg-link tabular-nums">0{i + 1}</span>
              <div>
                <Heading as="h3" size="card-title">
                  {s.title}
                </Heading>
                <Text tone="subtle" className="mt-2">
                  {s.body}
                </Text>
              </div>
            </Effect>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Families({ board }: { board: Board | null }) {
  return (
    <section className={section}>
      <SectionHead
        title="Whatever year you're in."
        continuation="Only roles you can apply for."
        lead="Tell us your year and graduation date, and we filter out everything you're not eligible for."
        className="max-w-2xl"
      />
      <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {FAMILIES.map((f, i) => {
          const count = board ? f.types.reduce((n, t) => n + (board.byType[t] ?? 0), 0) : null;
          return (
            <li key={f.title} className="flex">
              <Effect
                inView
                delay={i * 100}
                {...surface}
                className="flex flex-1 flex-col justify-between gap-12 rounded-panel bg-surface-tint p-5 sm:min-h-56"
              >
                <div>
                  <Meta tone="subtle">{f.who}</Meta>
                  <Heading as="h3" size="card-title" className="mt-1">
                    {f.title}
                  </Heading>
                </div>
                {count !== null &&
                  (count > 0 ? (
                    <div>
                      <CountingNumber
                        number={count}
                        inView
                        className="block font-display text-display text-fg tabular-nums"
                      />
                      <Meta tone="subtle" weight="regular">
                        open now
                      </Meta>
                    </div>
                  ) : (
                    <div>
                      <Meta tone="subtle" weight="regular">
                        None open yet
                      </Meta>
                      <a
                        href="#start"
                        className="mt-1 inline-flex items-center gap-1.5 text-label font-medium text-fg-link underline-offset-4 hover:underline"
                      >
                        Hear when they open
                        <Icon name="arrow-right" />
                      </a>
                    </div>
                  ))}
              </Effect>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function WhyYou() {
  return (
    <section className={section}>
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <SectionHead
            title="Every match says why."
            continuation="And what to lead with."
            className="max-w-xl"
          />
          <Reveal>
            {WHY.map((w, i) => (
              <div key={w.title} className={`border-t border-line py-5 ${i === 0 ? "mt-10" : ""}`}>
                <Text weight="medium">{w.title}</Text>
                <Text tone="subtle" className="mt-1">
                  {w.body}
                </Text>
              </div>
            ))}
          </Reveal>
        </div>
        <Effect inView {...surface}>
          <div className="rounded-frame bg-surface-tint p-4 sm:p-10">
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
                    You've built a Python service that handles payments, and this team writes Python every
                    day.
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
              </div>
            </figure>
          </div>
        </Effect>
      </div>
    </section>
  );
}

function Privacy() {
  return (
    <section className={`${container} py-6`}>
      <Effect inView {...surface}>
        <div className="on-brand grid gap-10 rounded-frame bg-surface-inverse p-6 sm:p-12 lg:grid-cols-2">
          <Heading size="headline" tone="on-brand" continuation="Always." className="max-w-md">
            Your CV stays yours.
          </Heading>
          <ul className="flex flex-col">
            {KEEPS.map((t) => (
              <li
                key={t}
                className="flex gap-3 border-t border-line-on-brand py-4 first:border-t-0 first:pt-0"
              >
                <Icon name="check" className="mt-1 shrink-0 text-fg-on-brand-subtle" />
                <Text tone="on-brand">{t}</Text>
              </li>
            ))}
          </ul>
        </div>
      </Effect>
    </section>
  );
}

function Questions() {
  return (
    <section className={section}>
      <div className="grid gap-10 lg:grid-cols-3">
        <SectionHead title="Questions." continuation="Asked before you upload." className="max-w-md" />
        <div className="border-b border-line lg:col-span-2">
          {FAQ.map((f) => (
            <details key={f.q} className="group border-t border-line">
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
    <footer>
      <div className={`${container} pb-6`}>
        <Effect inView {...surface}>
          <div className="on-brand relative isolate overflow-hidden rounded-frame bg-surface-brand px-6 py-16 sm:px-12 md:py-24">
            <LineGrid onBrand className="right-0 bottom-0 -z-10 h-full w-2/3 rotate-180" />
            <Heading
              size="display"
              tone="on-brand"
              continuation="Drop your CV and see what's open."
              className="max-w-4xl"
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
        </Effect>
      </div>
      <div className={`${container} flex flex-col gap-2 py-6 sm:flex-row sm:items-center sm:justify-between`}>
        <Lockup className="text-body" />
        <Meta tone="subtle" weight="regular">
          Jobs from employers' own job boards only.
        </Meta>
      </div>
    </footer>
  );
}

export default async function Home() {
  const board = await getOpenBoard();
  const now = Date.now();
  return (
    <div className="world-brand bg-surface-page text-fg">
      <Hero board={board} />
      <main>
        {board && <OpenNow board={board} now={now} />}
        <HowItWorks />
        <Families board={board} />
        <WhyYou />
        <Privacy />
        <Questions />
      </main>
      <Close />
    </div>
  );
}
