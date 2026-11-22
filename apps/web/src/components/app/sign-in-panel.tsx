"use client";
import { useId, useState } from "react";
import { Button, Heading, InlineAlert, Text } from "@/components/ui";
import { authClient } from "@/lib/auth-client";

type Props = { reason: string; callbackURL: string; google: boolean; onClose?: () => void };

/** Signup only appears when a student wants to save a role or get alerts (M2 spec §1). */
export function SignInPanel({ reason, callbackURL, google, onClose }: Props) {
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
      className="rounded-shell border border-line bg-surface-raised p-5"
      aria-label="Create your account"
    >
      <Heading as="h2" size="heading">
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
            <Button
              variant="primary"
              onClick={() => void authClient.signIn.social({ provider: "google", callbackURL })}
            >
              Continue with Google
            </Button>
          )}
          <form onSubmit={sendLink} className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor={emailId} className="sr-only">
              Email
            </label>
            <input
              id={emailId}
              type="email"
              required
              autoComplete="email"
              placeholder="you@university.ac.uk"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-9 min-w-0 flex-1 rounded-full border border-line bg-surface-page px-4 text-body"
            />
            <Button type="submit" pending={state === "sending"}>
              Email me a link
            </Button>
          </form>
          {state === "error" && (
            <InlineAlert>We couldn't send that link. Check the address and try again.</InlineAlert>
          )}
        </div>
      )}
      {onClose && (
        <button type="button" onClick={onClose} className="mt-3 text-label text-fg-subtle underline">
          Not now
        </button>
      )}
    </section>
  );
}
