"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { answerApplied, setAlerts, setStatus, toggleSave } from "@/app/actions";
import { Button, Select, Switch, Text } from "@/components/ui";
import { TRACK_STATUSES, type TrackStatus, trackLabel } from "@/lib/kinds";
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
  return (
    <Button
      size="icon"
      icon="bookmark"
      iconFilled={saved}
      pending={pending}
      onClick={toggle}
      label={saved ? "Saved. Remove from saved roles" : "Save this role"}
    />
  );
}
const statusOptions = TRACK_STATUSES.map((value) => ({ value, label: trackLabel[value] }));
/** The student's own status for a role, after Trackr's "My status" column. */
export function StatusSelect({ jobId, status }: { jobId: string; status: TrackStatus }) {
  const [pending, start] = useTransition();
  return (
    <Select
      label="Your status for this role"
      value={status}
      options={statusOptions}
      icon={status === "applied" ? "check" : status === "not_for_me" ? "close" : undefined}
      tone={status === "applied" ? "ok" : status === "not_for_me" ? "subtle" : "default"}
      pending={pending}
      className="w-36"
      onChange={(next) =>
        start(async () => {
          const r = await setStatus(jobId, next);
          if (r.needsAccount) {
            openSignup({
              reason: "Track your applications in your account",
              next: `/matches?then=status:${encodeURIComponent(jobId)}:${next}`,
            });
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        })
      }
    />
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
    const [kind, id, value] = then.split(":");
    const done = () => router.replace("/matches");
    if (kind === "save" && id) void toggleSave(id, true).then(done);
    else if (kind === "status" && id && TRACK_STATUSES.includes(value as TrackStatus))
      void setStatus(id, value as TrackStatus).then(done);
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
