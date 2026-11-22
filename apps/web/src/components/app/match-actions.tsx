"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { answerApplied, setAlerts, toggleSave } from "@/app/actions";
import { Button, Switch, Text } from "@/components/ui";
import { SignInPanel } from "./sign-in-panel";

type Signup = { reason: string; next: string } | null;

let openSignup: (s: Signup) => void = () => {};

export function SignupHost({ google }: { google: boolean }) {
  const [signup, setSignup] = useState<Signup>(null);
  openSignup = setSignup;
  if (!signup) return null;
  return (
    <div className="mb-6">
      <SignInPanel
        reason={signup.reason}
        callbackURL={signup.next}
        google={google}
        onClose={() => setSignup(null)}
      />
    </div>
  );
}

export function SaveButton({ jobId, saved }: { jobId: string; saved: boolean }) {
  const [pending, start] = useTransition();
  const toggle = () =>
    start(async () => {
      const r = await toggleSave(jobId, !saved);
      if (r.needsAccount) {
        openSignup({
          reason: "Save roles to your account",
          next: `/matches?then=save:${encodeURIComponent(jobId)}`,
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  if (saved) {
    return (
      <Button icon="check" pending={pending} onClick={toggle} label="Saved. Remove from saved roles">
        Saved
      </Button>
    );
  }
  return (
    <Button pending={pending} onClick={toggle}>
      Save
    </Button>
  );
}

export function AlertsToggle({ on }: { on: boolean }) {
  const [pending, start] = useTransition();
  return (
    <Switch
      checked={on}
      pending={pending}
      label="Email me new matches"
      description="We'll email you when a new role fits your CV."
      onChange={(next) =>
        start(async () => {
          const r = await setAlerts(next);
          if (r.needsAccount) {
            openSignup({ reason: "Get an email when a new role fits you", next: "/matches?then=alerts" });
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        })
      }
    />
  );
}

/** Finishes the action that sent the student to sign up, once they're back. */
export function ResumeAfterSignup({ then }: { then?: string }) {
  const router = useRouter();
  useEffect(() => {
    if (!then) return;
    const [kind, id] = then.split(":");
    const done = () => router.replace("/matches");
    if (kind === "save" && id) void toggleSave(id, true).then(done);
    else if (kind === "alerts") void setAlerts(true).then(done);
  }, [then, router]);
  return null;
}

/** Reasons fill in as they arrive (M2 spec §2.5). Stops after two minutes. */
export function RefreshWhilePending({ pending }: { pending: number }) {
  const router = useRouter();
  useEffect(() => {
    if (pending === 0) return;
    const started = Date.now();
    const id = setInterval(() => {
      if (Date.now() - started > 120_000) clearInterval(id);
      else router.refresh();
    }, 3_000);
    return () => clearInterval(id);
  }, [pending, router]);
  return null;
}

export function AppliedPrompt({ jobId, title, company }: { jobId: string; title: string; company: string }) {
  const [gone, setGone] = useState(false);
  const [pending, start] = useTransition();
  if (gone) return null;
  const answer = (a: "yes" | "not_yet" | "dismissed") =>
    start(async () => {
      await answerApplied(jobId, a);
      setGone(true);
    });
  return (
    <div
      role="status"
      className="mb-6 flex flex-col gap-3 rounded-panel bg-surface-sunken p-4 sm:flex-row sm:items-center"
    >
      <Text className="flex-1">
        Did you apply to {title} at {company}?
      </Text>
      <div className="flex gap-2">
        <Button variant="primary" pending={pending} onClick={() => answer("yes")}>
          Yes, I applied
        </Button>
        <Button onClick={() => answer("not_yet")}>Not yet</Button>
        <Button icon="close" onClick={() => answer("dismissed")} label="Dismiss" />
      </div>
    </div>
  );
}
