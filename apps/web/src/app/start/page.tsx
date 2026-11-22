import type { Metadata } from "next";
import { AppHeader } from "@/components/app/app-header";
import { StartForm } from "@/components/app/start-form";
import { Heading, Text } from "@/components/ui";
import { coverage } from "@/lib/data";

export const metadata: Metadata = { title: "Find your matches · tadpole" };
export const dynamic = "force-dynamic";

export default async function StartPage() {
  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-2xl px-4 py-10 md:py-16">
        <Heading as="h1" size="title">
          Find roles that fit your CV
        </Heading>
        <Text tone="subtle" className="mt-2" measure>
          Upload your CV and we'll show you matching internships, placements, spring weeks and graduate
          schemes. You only need an account to save roles or get alerts.
        </Text>
        <div className="mt-8">
          <StartForm coverage={await coverage()} siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} />
        </div>
        <Text size="body-sm" tone="faint" className="mt-4" measure>
          We remove your name, email, phone number and links before an AI model reads your CV. If you don't
          create an account, everything is deleted after 7 days.
        </Text>
      </main>
    </>
  );
}
