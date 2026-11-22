import { AppHeader } from "@/components/app/app-header";
import { SignInPanel } from "@/components/app/sign-in-panel";

export const metadata = { title: "Sign in · tadpole" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const callbackURL = next?.startsWith("/") && !next.startsWith("//") ? next : "/matches";
  return (
    <>
      <AppHeader onSignIn />
      <main className="mx-auto max-w-2xl px-4 py-12 md:py-16">
        <SignInPanel
          reason="Sign in to tadpole"
          callbackURL={callbackURL}
          google={Boolean(process.env.GOOGLE_CLIENT_ID)}
        />
      </main>
    </>
  );
}
