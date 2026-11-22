import Link from "next/link";
import { Lockup } from "@/components/brand/mark";
import { CvDrop } from "@/components/marketing/cv-drop";
import { Pond } from "@/components/marketing/pond";
import { buttonClasses, Heading, Meta, StatementCard, Text, TypeChip } from "@/components/ui";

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

const section = "mx-auto max-w-page px-6 md:px-10";

function Hero() {
  return (
    <section className="on-brand pond-reveal relative bg-surface-brand text-fg-on-brand">
      <div className={section}>
        <nav className="flex h-20 items-center justify-between">
          <Link
            href="/"
            className="flex items-center text-fg-on-brand no-underline"
            aria-label="tadpole home"
          >
            <Lockup className="text-heading" />
          </Link>
          <Link
            href="/login"
            className="rounded-full px-3 py-2 text-body-sm font-medium text-fg-on-brand no-underline transition-colors duration-(--duration-micro) hover:bg-hover-on-brand"
          >
            Sign in
          </Link>
        </nav>
        <div className="max-w-4xl pt-14 pb-24 lg:pt-20 lg:pb-32">
          <Heading as="h1" size="display" tone="on-brand">
            Roles that fit your CV,
            <br />
            the day they open.
          </Heading>
          <Text size="lead" tone="on-brand-subtle" className="mt-6 max-w-xl">
            See which internships, placements, spring weeks and graduate schemes fit you, and why. Free, and
            no account needed.
          </Text>
          <div className="mt-10">
            <CvDrop />
          </div>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="bg-surface-page py-24 md:py-32">
      <div className={`${section} grid items-center gap-16 lg:grid-cols-2`}>
        <div>
          <Heading size="headline" className="max-w-headline">
            Here's what a match looks like.
          </Heading>
          <Text size="lead" tone="subtle" measure className="mt-5">
            Every role points at the line on your CV that earned it, so you know what to lead with when you
            apply.
          </Text>
          <ol className="mt-10 flex flex-col gap-6">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-sunken text-label font-medium tabular-nums"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <div>
                  <Heading as="h3" size="heading">
                    {s.title}
                  </Heading>
                  <Text tone="subtle" className="mt-1">
                    {s.body}
                  </Text>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <StatementCard tone="brand">
          <TypeChip kind="internship" />
          <Heading as="h3" size="card-title" tone="on-brand" className="mt-4">
            Software Engineering Intern
          </Heading>
          <Meta tone="on-brand-subtle" className="mt-1">
            A trading firm in London
          </Meta>
          <div className="mt-6 rounded-panel bg-surface-page p-5 text-fg">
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
          <Text tone="on-brand-subtle" numeric className="mt-5">
            Closes 28 Nov, in 16 days
          </Text>
        </StatementCard>
      </div>
    </section>
  );
}

function WhereWeLook() {
  return (
    <section className="bg-surface-sunken py-24 md:py-32">
      <div className={section}>
        <Heading size="headline" className="max-w-headline">
          Straight from employers' own job boards.
        </Heading>
        <Text size="lead" tone="subtle" measure className="mt-5">
          We check them several times a day, so you hear about a role soon after it's posted. Today that's
          tech and quant firms, including:
        </Text>
        <ul className="mt-10 flex max-w-4xl flex-wrap gap-2">
          {EMPLOYERS.map((name) => (
            <li
              key={name}
              className="rounded-full border border-line bg-surface-raised px-4 py-2 text-body-sm font-medium"
            >
              {name}
            </li>
          ))}
        </ul>
        <Text tone="subtle" className="mt-8" measure>
          Banks, the Big 4 and asset managers, where most first-year spring weeks are, come next.
        </Text>
      </div>
    </section>
  );
}

function Privacy() {
  return (
    <section className="bg-surface-page py-24 md:py-32">
      <div className={section}>
        <Heading size="headline" className="max-w-headline">
          Your CV stays yours.
        </Heading>
        <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <Heading as="h3" size="heading">
              What we do
            </Heading>
            <ul className="mt-4 flex flex-col gap-3">
              {KEEPS.map((t) => (
                <li key={t} className="border-t border-line pt-3">
                  <Text tone="subtle">{t}</Text>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Heading as="h3" size="heading">
              What we never do
            </Heading>
            <ul className="mt-4 flex flex-col gap-3">
              {NEVER.map((t) => (
                <li key={t} className="border-t border-line pt-3">
                  <Text tone="subtle">{t}</Text>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Close() {
  return (
    <footer className="on-brand pond-reveal bg-surface-brand text-fg-on-brand">
      <div
        className={`${section} flex flex-col gap-10 py-24 md:py-32 lg:flex-row lg:items-end lg:justify-between`}
      >
        <Heading size="display" tone="on-brand" className="max-w-[14ch]">
          Hear about the next one first.
        </Heading>
        <Link
          href="/start"
          className={buttonClasses({ variant: "go", size: "lg", className: "self-start lg:self-auto" })}
        >
          Find my matches
        </Link>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <main>
      <Pond />
      <Hero />
      <HowItWorks />
      <WhereWeLook />
      <Privacy />
      <Close />
    </main>
  );
}
