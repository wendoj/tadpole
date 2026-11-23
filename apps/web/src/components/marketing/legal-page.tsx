import Link from "next/link";
import type { ReactNode } from "react";
import { Lockup } from "@/components/brand/mark";
import { Heading, Meta, Text } from "@/components/ui";

export const OPERATOR = "SNOWPANDA LIMITED";
export const ADDRESS =
  "2nd Floor College House, 17 King Edwards Road, Ruislip, London, United Kingdom, HA4 7AE";
export const CONTACT = "hello@tadpole.work";

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-surface-page text-fg">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center text-fg no-underline" aria-label="tadpole home">
          <Lockup className="text-heading" />
        </Link>
        <nav className="flex gap-5">
          <Link href="/privacy" className="text-label text-fg-subtle hover:text-fg">
            Privacy
          </Link>
          <Link href="/terms" className="text-label text-fg-subtle hover:text-fg">
            Terms
          </Link>
        </nav>
      </header>
      <main className="mx-auto max-w-3xl px-6 pt-10 pb-24">
        <Heading as="h1" size="headline">
          {title}
        </Heading>
        <Meta tone="subtle" weight="regular" className="mt-3">
          Last updated {updated}
        </Meta>
        <div className="mt-12 flex flex-col gap-12 [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-fg-subtle">
          {children}
        </div>
      </main>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <Heading as="h2" size="title">
        {title}
      </Heading>
      {children}
    </section>
  );
}

export const P = ({ children }: { children: ReactNode }) => <Text measure>{children}</Text>;

export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex max-w-measure list-disc flex-col gap-2 pl-5 text-body text-fg">
      {items.map((item, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static copy that never reorders
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}
export function Term({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <span className="font-medium">{label}:</span> {children}
    </>
  );
}
export function ContactDetails() {
  return (
    <List
      items={[
        <Term key="company" label="Company">
          {OPERATOR}
        </Term>,
        <Term key="address" label="Address">
          {ADDRESS}
        </Term>,
        <Term key="email" label="Email">
          <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
        </Term>,
      ]}
    />
  );
}
