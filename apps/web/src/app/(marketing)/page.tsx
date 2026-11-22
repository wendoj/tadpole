import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Lockup } from "@/components/brand/mark";
import { buttonClasses, cx, Heading, Icon, Meta, Text, TypeChip, TypeSwatch } from "@/components/ui";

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

const STEPS = [
  { title: "Drop your CV", body: "A PDF is all we need. No account, no forms." },
  { title: "Check four things", body: "Your year, graduation date, right to work and where you want to be." },
  { title: "See what fits", body: "Open roles ranked for you, each with the reason and the deadline." },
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

const DEADLINES = [
  {
    kind: "spring-week",
    role: "Spring insight week",
    closes: "Closes 14 Nov",
    bar: "col-start-1 col-span-4",
  },
  {
    kind: "internship",
    role: "Software Engineering Intern",
    closes: "Closes 28 Nov",
    bar: "col-start-2 col-span-7",
  },
  { kind: "graduate", role: "Graduate Trader", closes: "Closes 9 Jan", bar: "col-start-4 col-span-9" },
] as const;

const page = "mx-auto max-w-page px-6 md:px-10";
const frame = "mx-auto max-w-page border-x border-line";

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
        <Link href="/start" className={buttonClasses({ variant: "light" })}>
          Find my matches
        </Link>
      </div>
    </nav>
  );
}

function BoardStrip() {
  const names = EMPLOYERS.join("   ·   ");
  return (
    <div className="border-y border-line-on-brand">
      <div className={`${page} flex h-11 items-center gap-6`}>
        <p className="hidden shrink-0 text-label font-medium text-fg-on-brand sm:block">
          Straight from employers' job boards
        </p>
        <div className="relative min-w-0 flex-1 overflow-hidden mask-x-from-90%" aria-hidden>
          <p className="flex w-max gap-12 whitespace-pre font-mono text-caption text-fg-on-brand-subtle motion-safe:animate-marquee">
            <span>{names}</span>
            <span>{names}</span>
          </p>
        </div>
      </div>
    </div>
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
        <Meta weight="regular" className="mt-3">
          From your CV:{" "}
          <span className="rounded-tag bg-highlight px-1.5 py-0.5 text-fg">
            Built a Python service that reconciles card payments
          </span>
        </Meta>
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

function Hero() {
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
      <div className="absolute inset-x-0 top-0 -z-10 h-3/5 bg-linear-to-b from-surface-brand via-surface-brand/70 to-transparent" />
      <Nav />
      <BoardStrip />
      <div className={`${page} grid gap-12 pt-16 pb-20 md:pt-24 lg:grid-cols-12 lg:pb-28`}>
        <div className="lg:col-span-7">
          <Heading as="h1" size="display" tone="on-brand">
            Roles that fit your CV, the day they open.
          </Heading>
          <Text size="lead" tone="on-brand" className="mt-6 max-w-lg">
            See which internships, placements, spring weeks and graduate schemes fit you, and why. Free, and
            no account needed.
          </Text>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/start" className={buttonClasses({ variant: "light", size: "lg", icon: true })}>
              <Icon name="upload" stroke={2} />
              Drop your CV
            </Link>
            <Link href="#how" className={buttonClasses({ variant: "go", size: "lg" })}>
              See a match
            </Link>
          </div>
          <Meta tone="on-brand" weight="regular" className="mt-4">
            PDF, up to 5 MB.
          </Meta>
        </div>
        <div className="lg:col-span-5 lg:pt-40">
          <ExampleMatch />
        </div>
      </div>
    </header>
  );
}

function ArtCard({
  art,
  title,
  body,
  className,
  children,
}: {
  art: { src: string; position: string; pixel?: boolean };
  title: string;
  body: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <article
      className={cx(
        "on-brand relative isolate flex min-h-112 flex-col justify-between gap-10 overflow-hidden rounded-card bg-surface-inverse p-5 text-fg-on-brand sm:p-8",
        className,
      )}
    >
      <Image
        src={art.src}
        alt=""
        fill
        unoptimized
        sizes="(min-width: 1024px) 60vw, 100vw"
        className={cx("-z-10 object-cover", art.position, art.pixel && "art-pixel")}
      />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-linear-to-t from-surface-inverse/90 to-transparent" />
      <div className="flex flex-1 items-center justify-center">{children}</div>
      <div>
        <Heading as="h3" size="card-title" tone="on-brand">
          {title}
        </Heading>
        <Text tone="on-brand-subtle" className="mt-1 max-w-sm">
          {body}
        </Text>
      </div>
    </article>
  );
}

function Deadlines() {
  return (
    <div className="w-full max-w-lg rounded-panel bg-surface-page p-5 text-fg ring-1 ring-surface-inverse/10">
      <div className="flex items-center justify-between">
        <Meta>Your deadlines</Meta>
        <Meta tone="faint">Example</Meta>
      </div>
      <ul className="mt-4 flex flex-col gap-4">
        {DEADLINES.map((d) => (
          <li key={d.role}>
            <div className="flex items-baseline justify-between gap-3">
              <Text size="body-sm" weight="medium">
                {d.role}
              </Text>
              <span className="shrink-0 font-mono text-caption text-fg-subtle tabular-nums">{d.closes}</span>
            </div>
            <div className="mt-1.5 grid grid-cols-12">
              <TypeSwatch kind={d.kind} shape="bar" decorative className={d.bar} />
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-between border-t border-line pt-2 font-mono text-caption text-fg-faint">
        <span>Oct</span>
        <span>Nov</span>
        <span>Dec</span>
        <span>Jan</span>
      </div>
    </div>
  );
}

function Reason() {
  return (
    <div className="w-full max-w-sm rounded-panel bg-surface-page p-5 text-fg ring-1 ring-surface-inverse/10">
      <div className="flex items-center justify-between">
        <Meta>Why you</Meta>
        <Meta tone="faint">Example</Meta>
      </div>
      <Text className="mt-1">
        You've led a team project end to end, and this role runs its own client work.
      </Text>
      <div className="mt-4 flex items-start gap-3">
        <span className="mt-2 h-px w-6 shrink-0 bg-fg" aria-hidden />
        <Meta weight="regular">
          <span className="rounded-tag bg-highlight px-1.5 py-0.5 text-fg">
            Led a team of four to ship a society booking app
          </span>
        </Meta>
      </div>
    </div>
  );
}

function Steps() {
  return (
    <ol className="flex w-full max-w-4xl flex-col gap-3 md:flex-row md:gap-0">
      {STEPS.map((s, i) => (
        <li key={s.title} className="flex flex-1 flex-col md:flex-row">
          {i > 0 && (
            <span
              className="mx-auto h-4 w-px bg-fg-on-brand md:mx-0 md:h-px md:w-8 md:self-center"
              aria-hidden
            />
          )}
          <div className="flex-1 rounded-panel bg-surface-page p-4 text-fg ring-1 ring-surface-inverse/10">
            <Meta tone="faint" className="tabular-nums">
              Step {i + 1}
            </Meta>
            <Text weight="medium" className="mt-1">
              {s.title}
            </Text>
            <Meta tone="subtle" weight="regular" className="mt-1">
              {s.body}
            </Meta>
          </div>
        </li>
      ))}
    </ol>
  );
}

function HowItWorks() {
  return (
    <section id="how" className={`${frame} scroll-mt-4 px-6 py-24 md:px-10 md:py-32`}>
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <Heading size="headline" className="max-w-headline lg:col-span-7">
          Here's what a match looks like.
        </Heading>
        <Text size="lead" tone="subtle" className="max-w-md lg:col-span-5 lg:justify-self-end">
          Every role points at the line on your CV that earned it, so you know what to lead with when you
          apply.
        </Text>
      </div>
      <div className="mt-14 grid gap-4 lg:grid-cols-5">
        <ArtCard
          className="lg:col-span-2"
          art={{ src: "/art/athens-dither.png", position: "object-left", pixel: true }}
          title="A reason for every role"
          body="Pinned to the CV line that earned it."
        >
          <Reason />
        </ArtCard>
        <ArtCard
          className="lg:col-span-3"
          art={{ src: "/art/athens-dither.png", position: "object-center", pixel: true }}
          title="Every deadline on one line"
          body="See what closes first, and apply while it's still open."
        >
          <Deadlines />
        </ArtCard>
        <ArtCard
          className="lg:col-span-5"
          art={{ src: "/art/wivenhoe.jpg", position: "object-bottom" }}
          title="Three steps to your matches"
          body="No account, no forms. Sign up later if you want alerts."
        >
          <Steps />
        </ArtCard>
      </div>
    </section>
  );
}

function WhereWeLook() {
  return (
    <section className={`${frame} border-t`}>
      <div className="grid gap-6 px-6 pt-24 md:px-10 md:pt-32 lg:grid-cols-12 lg:items-end">
        <Heading size="headline" className="max-w-headline lg:col-span-7">
          Straight from employers' own job boards.
        </Heading>
        <Text size="lead" tone="subtle" className="max-w-md lg:col-span-5 lg:justify-self-end">
          We check them several times a day, so you hear about a role soon after it's posted. Today that's
          tech and quant firms, including:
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
    <section className={`${frame} border-t px-6 py-24 md:px-10 md:py-32`}>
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
        <Heading size="display" tone="on-brand" className="max-w-hero">
          Hear about the next one first.
        </Heading>
        <Text size="lead" tone="on-brand" className="mt-5 max-w-md">
          Drop your CV and see what's open for you today.
        </Text>
        <Link
          href="/start"
          className={buttonClasses({ variant: "go", size: "lg", icon: true, className: "mt-8" })}
        >
          <Icon name="upload" stroke={2} />
          Find my matches
        </Link>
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

export default function Home() {
  return (
    <>
      <Hero />
      <main>
        <HowItWorks />
        <WhereWeLook />
        <Privacy />
      </main>
      <Close />
    </>
  );
}
