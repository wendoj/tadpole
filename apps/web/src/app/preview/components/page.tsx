import type { ReactNode } from "react";
import { ControlDemos, MatchFilters, ModeSwitch } from "@/components/marketing/controls";
import {
  Button,
  buttonClasses,
  Heading,
  InlineAlert,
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

const kinds: OpportunityKind[] = ["internship", "placement", "spring-week", "graduate", "other"];
const statuses: StatusKind[] = ["opened", "closes-soon", "waiting", "draft-ready", "applied", "done"];
const longLabel = "Build my application pack for Graduate Analyst";

function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-line py-8 lg:grid-cols-5">
      <Heading as="h2" size="heading">
        {title}
      </Heading>
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-4">{children}</div>
    </section>
  );
}

export default function ComponentsShowcase() {
  return (
    <main className="mx-auto max-w-page bg-surface-page px-6 py-16 md:px-10">
      <Heading as="h1" size="headline">
        Components
      </Heading>
      <Text size="lead" tone="subtle" measure className="mt-4">
        Every canonical component in every state it supports. Registry: src/components/ui/registry.json.
      </Text>

      <Row title="Button">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="go" size="lg" icon="upload">
            Find my matches
          </Button>
          <Button variant="primary">Review pack</Button>
          <Button variant="confirm">Approve</Button>
          <Button>Not now</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" pending>
            Review pack
          </Button>
          <Button pending>Not now</Button>
          <Button variant="primary" disabled>
            Review pack
          </Button>
          <Button disabled>Not now</Button>
          <TextButton>Mark as applied</TextButton>
          <TextButton tone="subtle">Undo</TextButton>
        </div>
        <div className="w-64">
          <Button variant="primary" className="w-full">
            {longLabel}
          </Button>
        </div>
        <div className="on-brand flex flex-wrap items-center gap-3 rounded-panel bg-surface-brand p-4">
          <Button variant="go" size="lg">
            Find my matches
          </Button>
          <a href="#top" className={buttonClasses({ variant: "secondary-on-brand" })}>
            Sign in
          </a>
        </div>
      </Row>

      <Row title="Segmented">
        <div className="flex">
          <ModeSwitch />
        </div>
        <MatchFilters />
      </Row>

      <Row title="Form controls">
        <ControlDemos />
      </Row>
      <Row title="Status">
        <div className="flex flex-wrap gap-6">
          {statuses.map((s) => (
            <Status key={s} kind={s} />
          ))}
          <Status kind="opened" label="Opened 2h ago" />
        </div>
      </Row>

      <Row title="TypeChip">
        <div className="flex flex-wrap gap-2">
          {kinds.map((k) => (
            <TypeChip key={k} kind={k} />
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {kinds.map((k) => (
            <TypeChip key={k} kind={k} fresh={false} />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {kinds.map((k) => (
            <span key={k} className="flex items-center gap-2">
              <TypeSwatch kind={k} decorative />
              <Meta as="span" weight="regular">
                {kindLabel[k]}
              </Meta>
            </span>
          ))}
        </div>
      </Row>

      <Row title="InlineAlert">
        <InlineAlert>That file isn't a PDF under 5 MB. Export your CV as a PDF and try again.</InlineAlert>
        <InlineAlert tone="warn">This role closes in 2 days.</InlineAlert>
        <InlineAlert tone="ok">Your profile is saved.</InlineAlert>
      </Row>

      <Row title="Text">
        <Heading as="p" size="display">
          Display
        </Heading>
        <Heading as="p" size="headline">
          Headline
        </Heading>
        <Heading as="p" size="statement">
          Statement
        </Heading>
        <Heading as="p" size="card-title">
          Card title
        </Heading>
        <Heading as="p" size="title">
          Title
        </Heading>
        <Heading as="p" size="heading">
          Heading
        </Heading>
        <Text size="lead">Lead. The paragraph under a loud headline.</Text>
        <Text>Body. Matches arrive with the reasons they fit and the date they close.</Text>
        <Text size="body-sm">Body small. Used in tables.</Text>
        <Meta>Label. Next to controls and as meta lines.</Meta>
        <Meta size="caption" weight="regular">
          Caption. 09:12 · 14 Nov · 3 of 5
        </Meta>
      </Row>

      <Row title="Surfaces">
        <div className="grid gap-4 md:grid-cols-3">
          <StatementCard tone="brand">
            <TypeChip kind="internship" />
            <Heading as="p" size="card-title" tone="on-brand" className="mt-3">
              Brand card
            </Heading>
          </StatementCard>
          <StatementCard className="border border-line">
            <TypeChip kind="graduate" />
            <Heading as="p" size="card-title" className="mt-3">
              Paper card
            </Heading>
          </StatementCard>
          <StatementCard tone={{ tint: "spring-week" }}>
            <TypeChip kind="spring-week" />
            <Heading as="p" size="card-title" className="mt-3">
              Tinted card
            </Heading>
          </StatementCard>
        </div>
        <Panel>
          <div className="p-5">
            <Text>Panel. The quiet register's container.</Text>
          </div>
        </Panel>
      </Row>
    </main>
  );
}
