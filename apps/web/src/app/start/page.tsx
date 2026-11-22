import type { Metadata } from "next";
import Image from "next/image";
import { AppHeader } from "@/components/app/app-header";
import { StartForm } from "@/components/app/start-form";
import { Heading, Icon, Meta, Text } from "@/components/ui";

export const metadata: Metadata = { title: "Find your matches · tadpole" };
export const dynamic = "force-dynamic";

const NEXT = [
  { title: "We read your CV", body: "Your name, email and phone number are removed first." },
  { title: "You check four things", body: "Year, graduation date, right to work and where you want to be." },
  { title: "You see what fits", body: "Open roles ranked for you, each with the reason and the deadline." },
];

export default function StartPage() {
  return (
    <>
      <AppHeader column="page" />
      <main className="mx-auto grid max-w-5xl gap-10 px-4 py-10 md:py-16 lg:grid-cols-5 lg:gap-12">
        <div className="lg:col-span-3">
          <Heading as="h1" size="title">
            Find roles that fit your CV
          </Heading>
          <Text tone="subtle" className="mt-2" measure>
            Internships, placements, spring weeks and graduate schemes, matched to you. Free, and no account
            needed.
          </Text>
          <div className="mt-8">
            <StartForm siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} />
          </div>
          <Meta tone="faint" weight="regular" className="mt-5 flex items-start gap-2">
            <Icon name="lock" className="mt-px" />
            Without an account, everything is deleted after 7 days. Download or delete it sooner from
            settings.
          </Meta>
        </div>
        <aside className="self-start overflow-hidden rounded-card bg-surface-sunken lg:col-span-2">
          <div className="relative h-28">
            <Image
              src="/art/wivenhoe-lake.jpg"
              alt=""
              fill
              unoptimized
              sizes="(min-width: 1024px) 24rem, 100vw"
              className="object-cover"
            />
          </div>
          <div className="p-6">
            <Heading as="h2" size="card-title">
              What happens next
            </Heading>
            <ol className="mt-5 flex flex-col gap-4">
              {NEXT.map((step, i) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-tag bg-surface-raised font-mono text-caption text-fg tabular-nums ring-1 ring-line">
                    {i + 1}
                  </span>
                  <div>
                    <Text weight="medium">{step.title}</Text>
                    <Text size="body-sm" tone="subtle" className="mt-0.5">
                      {step.body}
                    </Text>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </main>
    </>
  );
}
