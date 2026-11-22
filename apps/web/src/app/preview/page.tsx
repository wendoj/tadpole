import Link from "next/link";
import { Badge, Heading, Meta, Text } from "@/components/ui";

export const metadata = { title: "Page preview" };

type Entry = { path: string; title: string; note: string; session?: boolean };

const GROUPS: { title: string; pages: Entry[] }[] = [
  {
    title: "Marketing",
    pages: [
      { path: "/", title: "Landing", note: "Live open-roles board, CV drop in the hero." },
      {
        path: "/preview/home-b",
        title: "Landing, paper direction",
        note: "Candidate after Amplemarket and ElevenLabs.",
      },
    ],
  },
  {
    title: "Onboarding",
    pages: [
      { path: "/start", title: "Start", note: "CV drop and the 18+ check." },
      { path: "/start/reading", title: "Reading", note: "Shown while the CV is parsed.", session: true },
      {
        path: "/start/confirm",
        title: "Confirm profile",
        note: "Year, graduation, right to work, places.",
        session: true,
      },
      { path: "/start/first", title: "First match", note: "The closest fit, on the pond.", session: true },
    ],
  },
  {
    title: "App",
    pages: [
      { path: "/matches", title: "Matches", note: "Dashboard: counts, filters, deadlines.", session: true },
      { path: "/settings", title: "Settings", note: "Account, alerts, Assist, your data.", session: true },
      { path: "/login", title: "Sign in", note: "Magic link, Google when configured." },
    ],
  },
  {
    title: "System",
    pages: [
      { path: "/preview/components", title: "Components", note: "Every UI component in every state." },
      { path: "/preview/fonts", title: "Font options", note: "Display face candidates side by side." },
      { path: "/preview/not-a-page", title: "Not found", note: "The 404 page." },
    ],
  },
];

function Frame({
  path,
  width,
  scale,
  height,
}: {
  path: string;
  width: number;
  scale: number;
  height: number;
}) {
  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-panel border border-line bg-surface-raised"
      style={{ width: width * scale, height: height * scale }}
    >
      <iframe
        src={path}
        title={`${path} at ${width}px`}
        loading="lazy"
        tabIndex={-1}
        className="pointer-events-none absolute top-0 left-0 origin-top-left border-0"
        style={{ width, height, transform: `scale(${scale})` }}
      />
    </div>
  );
}

export default function PagesPreview() {
  return (
    <main className="mx-auto max-w-page bg-surface-page px-6 py-16 md:px-10">
      <Heading as="h1" size="headline">
        Pages
      </Heading>
      <Text size="lead" tone="subtle" measure className="mt-4">
        Every route at desktop and phone width, rendered live. Pages marked "Needs a CV" redirect to Start
        until you have uploaded one in this browser.
      </Text>
      {GROUPS.map((group) => (
        <section key={group.title} className="mt-14">
          <Heading as="h2" size="title">
            {group.title}
          </Heading>
          <ul className="mt-6 flex flex-col gap-10">
            {group.pages.map((p) => (
              <li key={p.path} className="grid gap-4 border-t border-line pt-6 lg:grid-cols-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Heading as="h3" size="heading">
                      {p.title}
                    </Heading>
                    {p.session && <Badge>Needs a CV</Badge>}
                  </div>
                  <Meta tone="subtle" weight="regular" className="mt-1">
                    {p.note}
                  </Meta>
                  <Link href={p.path} className="mt-3 inline-block font-mono text-caption text-fg-link">
                    {p.path}
                  </Link>
                </div>
                <div className="flex gap-4 overflow-x-auto lg:col-span-3">
                  <Frame path={p.path} width={1440} height={900} scale={0.4} />
                  <Frame path={p.path} width={390} height={844} scale={0.425} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
