"use client";
import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { Button, Heading, InlineAlert, Input, Text, TextButton } from "@/components/ui";
import { authClient } from "@/lib/auth-client";

type Props = {
  reason: string;
  callbackURL: string;
  google: boolean;
  onClose?: () => void;
  /** page: the whole of /login, so no box and the reason is the page's h1. */
  look?: "card" | "page";
};

/** Signup only appears when a student wants to save a role or get alerts (M2 spec §1). */
export function SignInPanel({ reason, callbackURL, google, onClose, look = "card" }: Props) {
  const emailId = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const res = await authClient.signIn.magicLink({ email, callbackURL });
    setState(res.error ? "error" : "sent");
  }

  return (
    <section
      className={look === "card" ? "rounded-card border border-line bg-surface-raised p-5" : undefined}
      aria-label="Create your account"
    >
      <Heading as={look === "page" ? "h1" : "h2"} size={look === "page" ? "title" : "heading"}>
        {reason}
      </Heading>
      <Text tone="subtle" className="mt-1">
        Your CV and matches move into your account, so nothing is lost.
      </Text>
      {state === "sent" ? (
        <InlineAlert tone="ok" className="mt-4">
          Check {email} for your sign-in link. It expires in 15 minutes.
        </InlineAlert>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          {google && (
            <>
              <Button onClick={() => void authClient.signIn.social({ provider: "google", callbackURL })}>
                <span className="flex items-center gap-2">
                  <Image src="/google.svg" alt="" width={16} height={16} unoptimized />
                  Continue with Google
                </span>
              </Button>
              <p className="flex items-center gap-3 text-caption text-fg-faint" aria-hidden>
                <span className="h-px flex-1 bg-line" />
                or
                <span className="h-px flex-1 bg-line" />
              </p>
            </>
          )}
          <form onSubmit={sendLink} className="flex flex-col gap-2">
            <label htmlFor={emailId} className="sr-only">
              Email
            </label>
            <Input
              id={emailId}
              type="email"
              shape="pill"
              required
              autoComplete="email"
              placeholder="you@university.ac.uk"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button type="submit" variant="primary" pending={state === "sending"}>
              Email me a link
            </Button>
          </form>
          {state === "error" && (
            <InlineAlert>We couldn't send that link. Check the address and try again.</InlineAlert>
          )}
        </div>
      )}
      <Text size="body-sm" tone="faint" className="mt-4">
        By signing in, you agree to our{" "}
        <Link href="/terms" className="underline hover:text-fg">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline hover:text-fg">
          Privacy Policy
        </Link>
        .
      </Text>
      {onClose && (
        <TextButton tone="subtle" onClick={onClose} className="mt-3">
          Not now
        </TextButton>
      )}
    </section>
  );
}
