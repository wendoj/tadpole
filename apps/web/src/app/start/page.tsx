import type { Metadata } from "next";
import { AppHeader } from "@/components/app/app-header";
import { StartForm } from "@/components/app/start-form";
import { Heading, Text } from "@/components/ui";

export const metadata: Metadata = { title: "Find your matches · tadpole" };
export const dynamic = "force-dynamic";

export default function StartPage() {
  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-2xl px-4 py-12 md:py-16">
        <Heading as="h1" size="title">
          Find roles that fit your CV
        </Heading>
        <Text tone="subtle" className="mt-2" measure>
          See which internships, placements, spring weeks and graduate schemes fit you, and why. No account
          needed.
        </Text>
        <div className="mt-8">
          <StartForm siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} />
        </div>
        <Text size="body-sm" tone="faint" className="mt-6" measure>
          We remove your name, email and phone number before an AI model reads your CV. Without an account,
          everything is deleted after 7 days.
        </Text>
      </main>
    </>
  );
}
