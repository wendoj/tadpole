import { Lockup } from "@/components/brand/mark";
import { MatchFilters, ModeSwitch } from "@/components/marketing/controls";
import { CvDrop } from "@/components/marketing/cv-drop";
import {
  Button,
  buttonClasses,
  cx,
  Heading,
  kindFg,
  kindLabel,
  Meta,
  type OpportunityKind,
  Panel,
  StatementCard,
  Status,
  type StatusKind,
  Text,
  TextButton,
  TypeChip,
  TypeSwatch,
} from "@/components/ui";

// Example data only (PRODUCT.md, Evidence on Hand): fictional employers, synthetic dates.
const RANGE = { startDay: 1, days: 44 };
const TODAY = 12;

type Example = {
  employer: string;
  role: string;
  kind: OpportunityKind;
  opened: string;
  closes: string;
  openDay: number;
  closeDay: number;
  fresh: boolean;
  reasons: readonly string[];
};

const kestrel: Example = {
  employer: "Kestrel Labs",
  role: "Software Engineering Intern, Summer 2026",
  kind: "internship",
  opened: "Opened 2h ago",
  closes: "Closes 28 Nov",
  openDay: 12,
  closeDay: 28,
  fresh: true,
  reasons: ["React and TypeScript projects", "Penultimate year, as asked"],
};

const northwind: Example = {
  employer: "Northwind Capital",
  role: "Spring Insight Week",
  kind: "spring-week",
  opened: "Opened yesterday",
  closes: "Closes 30 Nov",
  openDay: 11,
  closeDay: 30,
  fresh: false,
  reasons: ["First year, as asked", "Maths A level, grade A*"],
};

const harbour: Example = {
  employer: "Harbour Systems",
  role: "Industrial Placement 2026 to 2027",
  kind: "placement",
  opened: "Opened 3 days ago",
  closes: "Closes 8 Dec",
  openDay: 9,
  closeDay: 38,
  fresh: false,
  reasons: ["Placement year on your course", "Python data project"],
};

const examples = [kestrel, northwind, harbour];

const pct = (day: number) => `${((day - RANGE.startDay) / RANGE.days) * 100}%`;

function ExampleCard({
  example,
  align = "left",
  tinted = false,
}: {
  example: Example;
  align?: "left" | "right";
  tinted?: boolean;
}) {
  const right = align === "right";
  // Loud surfaces only: a secondary card may wear its family tint, with the family's deep colour for quiet text.
  const quiet = tinted ? kindFg[example.kind] : "text-fg-subtle";
  return (
    <StatementCard
      tone={tinted ? { tint: example.kind } : "paper"}
      className={cx("flex min-h-70 flex-col justify-between", right && "items-end text-right")}
    >
      <div className={cx("flex flex-col gap-3", right && "items-end")}>
        <TypeChip kind={example.kind} fresh={example.fresh} />
        <div>
          <Meta className={quiet}>{example.employer}</Meta>
          <Heading as="h3" size="card-title" className="mt-1">
            {example.role}
          </Heading>
        </div>
        <ul className="flex flex-col gap-1">
          {example.reasons.map((r) => (
            <Meta as="li" key={r} weight="regular" className={quiet}>
              {r}
            </Meta>
          ))}
        </ul>
      </div>
      <Meta tone="default" numeric>
        {example.opened} · {example.closes}
      </Meta>
    </StatementCard>
  );
}

function TimeRuler() {
  const ticks = [
    { day: 1, label: "1 Nov" },
    { day: 8, label: "8 Nov" },
    { day: 15, label: "15 Nov" },
    { day: 22, label: "22 Nov" },
    { day: 29, label: "29 Nov" },
    { day: 36, label: "6 Dec" },
    { day: 43, label: "13 Dec" },
  ];
  return (
    <figure className="mt-16 pb-10" aria-label="Example matches on a shared timeline from opening to closing">
      <div className="relative h-23">
        {examples.map((e, i) => (
          <div
            key={e.employer}
            className="absolute flex items-center gap-2"
            style={{
              left: pct(e.openDay),
              width: `calc(${pct(e.closeDay)} - ${pct(e.openDay)})`,
              top: i * 26,
            }}
          >
            <TypeSwatch kind={e.kind} fresh={e.fresh} shape="bar" className="flex-1" />
            <Meta
              as="span"
              size="caption"
              weight="medium"
              tone="on-brand-subtle"
              numeric
              className="shrink-0 whitespace-nowrap"
            >
              {e.employer.split(" ")[0]} · {e.closes.replace("Closes ", "")}
            </Meta>
          </div>
        ))}
      </div>
      <div className="relative h-8 border-t-[1.5px] border-fg-on-brand-subtle">
        {ticks.map((t) => (
          <span
            key={t.day}
            className="absolute top-0 -translate-x-1/2 pt-2 text-caption text-fg-on-brand-subtle tabular-nums first:translate-x-0"
            style={{ left: pct(t.day) }}
          >
            <span className="absolute -top-[5px] left-1/2 h-[9px] w-[1.5px] -translate-x-1/2 bg-fg-on-brand-subtle" />
            {t.label}
          </span>
        ))}
        <span
          className="absolute -top-30 h-30 w-[1.5px] bg-action-go"
          style={{ left: pct(TODAY) }}
          aria-hidden
        />
        <span
          className="absolute -top-34 -translate-x-1/2 rounded-full bg-action-go px-2 py-0.5 text-caption font-semibold text-fg"
          style={{ left: pct(TODAY) }}
        >
          Today
        </span>
      </div>
    </figure>
  );
}

function NavLink({ href, children, className }: { href: string; children: string; className?: string }) {
  return (
    <a
      href={href}
      className={cx(
        "rounded-full px-3 py-2 text-body-sm font-medium text-fg-on-brand no-underline",
        "transition-colors duration-(--duration-micro) hover:bg-hover-on-brand",
        className,
      )}
    >
      {children}
    </a>
  );
}

function Hero() {
  return (
    <section id="start" className="on-brand relative overflow-hidden bg-surface-brand text-fg-on-brand">
      <div className="mx-auto max-w-page px-6 md:px-10">
        <nav className="flex h-20 items-center justify-between">
          <a
            href="#start"
            className="flex items-center gap-2 text-fg-on-brand no-underline"
            aria-label="tadpole home"
          >
            <Lockup className="text-heading" />
          </a>
          <div className="flex items-center gap-1 sm:gap-2">
            <NavLink href="#how" className="hidden sm:inline-flex">
              How it works
            </NavLink>
            <NavLink href="#coverage" className="hidden sm:inline-flex">
              Where we look
            </NavLink>
            {/* TODO(M2): Sign in, once Better Auth ships. */}
            <a
              href="#start"
              className={buttonClasses({ variant: "secondary-on-brand", className: "text-body-sm" })}
            >
              Drop your CV
            </a>
          </div>
        </nav>

        <Heading as="h1" size="display" tone="on-brand" className="mt-10 lg:mt-16">
          Roles that fit your CV,
          <br />
          the day they open.
        </Heading>

        <div className="mt-10 grid gap-10 lg:-mt-6 lg:grid-cols-[minmax(0,1fr)_760px] lg:items-end">
          <Text size="lead" tone="on-brand-subtle" className="max-w-[42ch] lg:mb-6">
            tadpole reads employers' own job boards several times a day. Every new internship, placement,
            spring week and graduate scheme is matched against your CV, with the reasons it fits and the date
            it closes.
          </Text>

          <div className="relative flex flex-col gap-4 lg:block lg:h-100">
            <div className="hidden lg:absolute lg:top-12 lg:left-0 lg:block lg:w-80 lg:-rotate-6">
              <ExampleCard example={harbour} tinted />
            </div>
            <div className="hidden lg:absolute lg:top-6 lg:right-0 lg:block lg:w-80 lg:rotate-[5deg]">
              <ExampleCard example={northwind} align="right" tinted />
            </div>
            <div className="relative z-10 lg:absolute lg:top-0 lg:left-1/2 lg:w-85 lg:-translate-x-1/2">
              <CvDrop />
            </div>
            <div className="lg:hidden">
              <ExampleCard example={kestrel} />
            </div>
            <Meta
              size="caption"
              tone="on-brand-subtle"
              className="lg:absolute lg:-bottom-8 lg:left-1/2 lg:-translate-x-1/2"
            >
              Example matches. Employers and dates are made up.
            </Meta>
          </div>
        </div>

        <div className="hidden md:block">
          <TimeRuler />
        </div>
        <div className="h-12 md:hidden" />
      </div>
    </section>
  );
}

const reasonRows = [
  {
    reason: "You've shipped React and TypeScript, which the team uses every day.",
    cv: "Built a revision timetable app in React and TypeScript, used by 1,800 students",
  },
  {
    reason: "You're in your penultimate year, which this internship asks for.",
    cv: "BSc Computer Science, University of Leeds, 2023 to 2027",
  },
  {
    reason: "Running a hackathon shows the teamwork they list.",
    cv: "Treasurer, Leeds Hack Society: ran a 120-person hackathon",
  },
];

const reasonRow = ["row-start-2", "row-start-3", "row-start-4"];

function LeaderLine() {
  return (
    <div className="mx-[-6px] flex items-center" aria-hidden>
      <span className="size-[7px] shrink-0 rounded-full bg-fg" />
      <span className="h-[1.5px] flex-1 bg-fg" />
      <span className="size-[7px] shrink-0 rounded-full bg-fg" />
    </div>
  );
}

function Reasons() {
  const ex = kestrel;
  return (
    <section id="how" className="bg-surface-page py-24 md:py-32">
      <div className="mx-auto max-w-page px-6 md:px-10">
        <Heading size="headline" className="max-w-[18ch]">
          Every reason points at a line on your CV.
        </Heading>
        <Text size="lead" tone="subtle" measure className="mt-5">
          No vague "92% match". tadpole tells you which part of your CV earned the role, so you know what to
          lead with when you apply. If a reason is wrong, you fix it on the card.
        </Text>

        <div className="mt-16 hidden grid-cols-[minmax(0,460px)_minmax(96px,1fr)_minmax(0,460px)] lg:grid">
          <div className="col-start-1 row-span-5 row-start-1 rounded-card bg-surface-brand" aria-hidden />
          <div
            className="col-start-3 row-span-5 row-start-1 rounded-panel border border-line bg-surface-raised"
            aria-hidden
          />

          <div className="on-brand col-start-1 row-start-1 flex flex-col gap-3 p-8 pb-4 text-fg-on-brand">
            <TypeChip kind={ex.kind} />
            <Meta tone="on-brand-subtle">{ex.employer}</Meta>
            <Heading as="h3" size="statement" tone="on-brand">
              {ex.role}
            </Heading>
          </div>
          <div className="col-start-3 row-start-1 p-8 pb-4">
            <Meta>Your CV</Meta>
            <Heading as="p" size="heading" className="mt-1">
              Example student
            </Heading>
            <Meta size="caption" tone="faint">
              Page 1 of 1
            </Meta>
          </div>

          {reasonRows.map((row, i) => (
            <div key={row.cv} className="contents">
              <Text tone="on-brand" className={cx("col-start-1 mx-8 my-4 flex items-center", reasonRow[i])}>
                {row.reason}
              </Text>
              <div className={cx("col-start-2 flex items-center", reasonRow[i])}>
                <div className="w-full">
                  <LeaderLine />
                </div>
              </div>
              <Text className={cx("col-start-3 mx-8 my-4 flex items-center", reasonRow[i])}>
                <span className="rounded-tag bg-highlight px-1.5 py-0.5 [box-decoration-break:clone]">
                  {row.cv}
                </span>
              </Text>
            </div>
          ))}

          <Meta tone="on-brand" numeric className="col-start-1 row-start-5 mx-8 mt-4 mb-8">
            {ex.opened} · {ex.closes}
          </Meta>
          <Meta weight="regular" tone="faint" className="col-start-3 row-start-5 mx-8 mt-4 mb-8">
            Highlights show the lines tadpole used.
          </Meta>
        </div>

        <StatementCard tone="brand" as="div" className="mt-12 lg:hidden">
          <TypeChip kind={ex.kind} />
          <Meta tone="on-brand-subtle" className="mt-3">
            {ex.employer}
          </Meta>
          <Heading as="h3" size="card-title" tone="on-brand" className="mt-1">
            {ex.role}
          </Heading>
          <ul className="mt-5 flex flex-col gap-4">
            {reasonRows.map((row) => (
              <li key={row.cv}>
                <Text tone="on-brand">{row.reason}</Text>
                <Meta weight="regular" tone="on-brand-subtle" className="mt-2">
                  From your CV:{" "}
                  <span className="rounded-tag bg-hover-on-brand px-1 text-fg-on-brand">{row.cv}</span>
                </Meta>
              </li>
            ))}
          </ul>
        </StatementCard>
      </div>
    </section>
  );
}

type Row = {
  kind: OpportunityKind;
  fresh: boolean;
  role: string;
  employer: string;
  score: number;
  due: string;
  dueSoon?: boolean;
  status: StatusKind;
  statusLabel?: string;
};

const rows: Row[] = [
  {
    kind: "internship",
    fresh: true,
    role: "Software Engineering Intern",
    employer: "Kestrel Labs",
    score: 92,
    due: "in 16 days",
    status: "opened",
    statusLabel: "Opened 2h ago",
  },
  {
    kind: "internship",
    fresh: false,
    role: "Off-cycle Robotics Intern",
    employer: "Maple Robotics",
    score: 74,
    due: "in 2 days",
    dueSoon: true,
    status: "closes-soon",
  },
  {
    kind: "spring-week",
    fresh: false,
    role: "Spring Insight Week",
    employer: "Northwind Capital",
    score: 88,
    due: "in 18 days",
    status: "waiting",
  },
  {
    kind: "placement",
    fresh: false,
    role: "Industrial Placement",
    employer: "Harbour Systems",
    score: 84,
    due: "in 26 days",
    status: "draft-ready",
  },
  {
    kind: "graduate",
    fresh: false,
    role: "Graduate Analyst",
    employer: "Fenwick & Rowe",
    score: 79,
    due: "in 51 days",
    status: "applied",
  },
];

function AppPreview() {
  return (
    <section id="app" className="bg-surface-sunken py-24 md:py-32">
      <div className="mx-auto max-w-page px-6 md:px-10">
        <Heading size="headline" className="max-w-[20ch]">
          Inside the app, it gets quiet.
        </Heading>
        <Text size="lead" tone="subtle" measure className="mt-5">
          Your matches, your deadlines and what tadpole did for you, written in plain words. Colour only means
          something.
        </Text>

        <Panel className="mt-14">
          <div className="flex h-12 items-center gap-6 border-b border-line px-5 text-label font-medium">
            <Lockup className="text-body text-fg" />
            <span className="text-fg-link">Matches</span>
            <span className="text-fg-subtle">Applications</span>
            <span className="hidden text-fg-subtle sm:inline">Settings</span>
            <ModeSwitch />
          </div>

          <div className="grid lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0 p-5 md:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <Heading as="h3" size="title">
                  Matches
                </Heading>
                <Meta weight="regular" numeric>
                  3 new today · 41 open
                </Meta>
              </div>
              <MatchFilters />

              <table className="mt-5 w-full border-collapse text-left text-body-sm">
                <thead className="sr-only">
                  <tr>
                    <th>Role</th>
                    <th>Score</th>
                    <th>Closes</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr
                      key={r.role}
                      className="border-t border-line transition-colors duration-(--duration-micro) hover:bg-hover"
                    >
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <TypeSwatch kind={r.kind} fresh={r.fresh} decorative />
                          <div className="min-w-0">
                            <p className="truncate font-medium">{r.role}</p>
                            <Meta weight="regular" className="truncate">
                              {r.employer} · {kindLabel[r.kind]}
                            </Meta>
                          </div>
                        </div>
                      </td>
                      <td className="hidden py-3 pr-4 text-right font-medium tabular-nums sm:table-cell">
                        {r.score}
                      </td>
                      <td
                        className={cx(
                          "py-3 pr-4 text-right whitespace-nowrap tabular-nums",
                          r.dueSoon ? "font-medium text-fg-warn" : "text-fg-subtle",
                        )}
                      >
                        {r.due}
                      </td>
                      <td className="hidden py-3 md:table-cell">
                        <Status kind={r.status} label={r.statusLabel} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <aside className="border-t border-line bg-surface-page lg:border-t-0 lg:border-l">
              <div className="p-5 md:p-6">
                <Status kind="waiting" />
                <Text weight="medium" className="mt-2">
                  Your pack for Spring Insight Week at Northwind Capital is ready
                </Text>
                <Meta weight="regular" className="mt-1.5">
                  A cover letter, a tailored CV and answers to 2 questions. Each one shows the CV lines it
                  used.
                </Meta>
                <div className="mt-4 flex gap-2">
                  <Button variant="primary">Review pack</Button>
                  <Button>Not now</Button>
                </div>
              </div>

              <div className="border-t border-line p-5 md:p-6">
                <Status kind="done" />
                <Text weight="medium" className="mt-2">
                  Built your pack for Graduate Analyst at Fenwick & Rowe
                </Text>
                <ol className="mt-2 flex flex-col gap-1">
                  <Meta as="li" weight="regular">
                    Cover letter drawn from 3 lines of your CV
                  </Meta>
                  <Meta as="li" weight="regular">
                    One-page CV, reordered for analytics
                  </Meta>
                  <Meta as="li" weight="regular">
                    Answers to 4 form questions
                  </Meta>
                </ol>
                <div className="mt-3 flex items-center justify-between">
                  <Meta weight="regular" tone="faint" numeric>
                    Assist · Today, 09:12
                  </Meta>
                  <TextButton>Mark as applied</TextButton>
                </div>
              </div>
            </aside>
          </div>
        </Panel>
      </div>
    </section>
  );
}

// Honest coverage (PRODUCT.md, "Who launch actually serves"): name the systems we read, never employers as partners.
function Coverage() {
  return (
    <section id="coverage" className="bg-surface-page py-24 md:py-32">
      <div className="mx-auto grid max-w-page gap-12 px-6 md:px-10 lg:grid-cols-2">
        <div>
          <Heading size="headline" className="max-w-[16ch]">
            Straight from the employer, several times a day.
          </Heading>
          <Text size="lead" tone="subtle" measure className="mt-5">
            tadpole reads employers' own careers sites, the place a role appears first. It never copies
            listings from LinkedIn, Indeed or other job boards, so there are no stale reposts and no
            duplicates.
          </Text>
        </div>
        <div className="flex flex-col gap-4">
          <StatementCard as="div" tone={{ tint: "internship" }}>
            <Heading as="h3" size="card-title">
              Ready at launch
            </Heading>
            <Text className="mt-2">
              Tech and quant firms that hire through Greenhouse, Lever and Ashby. That covers summer
              internships, placements and graduate schemes in software and trading, and spring weeks at quant
              firms.
            </Text>
          </StatementCard>
          <StatementCard as="div" tone={{ tint: "spring-week" }}>
            <Heading as="h3" size="card-title">
              Coming next
            </Heading>
            <Text className="mt-2">
              Banks, the Big 4 and asset managers, where most first-year spring weeks are. Many of them use
              Workday, which we're adding next.
            </Text>
          </StatementCard>
        </div>
      </div>
    </section>
  );
}

const promises = [
  {
    title: "Nothing is sent without you",
    body: "tadpole drafts your cover letter, tailored CV and answers. You read them and you send them.",
  },
  {
    title: "Your CV stays yours",
    body: "Download everything we hold about you, or delete your account and every file, from settings.",
  },
  {
    title: "Fewer, better, earlier",
    body: "We show you the roles you're likely to get while they're still open, not a hundred you'll never hear back from.",
  },
];

function Promises() {
  return (
    <section className="bg-surface-sunken py-24 md:py-28">
      <div className="mx-auto max-w-page px-6 md:px-10">
        <Heading size="headline" className="max-w-[18ch]">
          Built for the way you apply.
        </Heading>
        <ul className="mt-12 grid gap-x-10 gap-y-8 md:grid-cols-3">
          {promises.map((p) => (
            <li key={p.title} className="border-t border-line pt-5">
              <Heading as="h3" size="heading">
                {p.title}
              </Heading>
              <Text tone="subtle" className="mt-2">
                {p.body}
              </Text>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Close() {
  return (
    <footer className="on-brand bg-surface-brand text-fg-on-brand">
      <div className="mx-auto flex max-w-page flex-col gap-10 px-6 py-24 md:px-10 lg:flex-row lg:items-end lg:justify-between">
        <Heading size="display" tone="on-brand" className="max-w-[14ch]">
          Hear about the next one first.
        </Heading>
        <a
          href="#start"
          className={buttonClasses({ variant: "go", size: "lg", className: "self-start lg:self-auto" })}
        >
          Find my matches
        </a>
      </div>
      <div className="mx-auto flex max-w-page flex-wrap justify-between gap-4 border-t border-line-on-brand px-6 py-6 md:px-10">
        <Meta weight="regular" tone="on-brand-subtle">
          Employers, roles, dates and CV lines on this page are examples.
        </Meta>
        <Meta weight="regular" tone="on-brand-subtle">
          tadpole.work
        </Meta>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <main>
      <Hero />
      <Reasons />
      <Coverage />
      <AppPreview />
      <Promises />
      <Close />
    </main>
  );
}
