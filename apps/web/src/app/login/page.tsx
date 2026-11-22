import Link from "next/link";
import { SignInPanel } from "@/components/app/sign-in-panel";
import { Lockup } from "@/components/brand/mark";
import { DotGrid } from "@/components/marketing/dot-grid";
import { Heading, Meta, Text } from "@/components/ui";

export const metadata = { title: "Sign in · tadpole" };

/** Two columns after shadcn's signup-02 block: the form, and the product on an ultramarine panel. */
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const callbackURL = next?.startsWith("/") && !next.startsWith("//") ? next : "/matches";
  return (
    <div className="grid min-h-dvh bg-surface-page lg:grid-cols-2">
      <div className="flex flex-col p-6 md:p-10">
        <Link href="/" className="flex w-fit items-center text-fg no-underline" aria-label="tadpole home">
          <Lockup className="text-heading" />
        </Link>
        <main className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">
            <SignInPanel
              look="page"
              reason="Sign in to tadpole"
              callbackURL={callbackURL}
              google={Boolean(process.env.GOOGLE_CLIENT_ID)}
            />
            <Meta tone="subtle" weight="regular" className="mt-6">
              New here? The same link makes your free account.
            </Meta>
          </div>
        </main>
      </div>
      <aside
        aria-hidden
        className="on-brand relative isolate m-3 hidden items-center justify-center overflow-hidden rounded-frame bg-surface-brand p-12 lg:flex"
      >
        <DotGrid className="inset-0 -z-10 size-full" />
        <figure className="w-full max-w-md rounded-card bg-surface-chrome p-6 shadow-product">
          <div className="flex items-baseline justify-between gap-4">
            <Heading as="p" size="heading">
              Software Engineering Intern
            </Heading>
            <p className="flex items-baseline gap-1.5">
              <span className="font-display text-title text-fg tabular-nums">92</span>
              <Meta as="span" tone="subtle" weight="regular">
                fit
              </Meta>
            </p>
          </div>
          <Meta tone="subtle" weight="regular">
            A trading firm · London
          </Meta>
          <Text className="mt-4">
            You've built a Python service that handles payments, and this team writes Python every day.
          </Text>
          <p className="mt-2 text-label text-fg-subtle">
            From your CV:{" "}
            <span className="rounded-tag bg-highlight px-1.5 py-0.5 text-fg">
              Built a Python service that reconciles card payments
            </span>
          </p>
          <div className="mt-5 flex justify-between border-t border-line pt-4 font-mono text-caption text-fg-subtle tabular-nums">
            <span>Example</span>
            <span>Closes 28 Nov, in 16 days</span>
          </div>
        </figure>
      </aside>
    </div>
  );
}
