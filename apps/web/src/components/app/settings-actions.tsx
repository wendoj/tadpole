"use client";
import { useState } from "react";
import { Button, InlineAlert } from "@/components/ui";
import { authClient } from "@/lib/auth-client";

export function BillingButton({ kind }: { kind: "checkout" | "portal" }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  return (
    <>
      <Button
        variant={kind === "checkout" ? "primary" : "secondary"}
        pending={pending}
        onClick={async () => {
          setPending(true);
          const res = await fetch(`/api/billing/${kind}`, { method: "POST" });
          const data = (await res.json().catch(() => ({}))) as { url?: string };
          if (data.url) window.location.href = data.url;
          else {
            setError(true);
            setPending(false);
          }
        }}
      >
        {kind === "checkout" ? "Start 7-day free trial" : "Manage billing"}
      </Button>
      {error && (
        <InlineAlert className="mt-2">Billing isn't available right now. Try again later.</InlineAlert>
      )}
    </>
  );
}

export function DeleteAccount() {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  if (!confirming) {
    return (
      <div>
        <Button variant="danger" onClick={() => setConfirming(true)}>
          Delete my account
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2 rounded-panel bg-surface-fail p-4 text-fg-fail sm:flex-row sm:items-center">
      <span className="flex-1 text-body">Delete your account and everything in it?</span>
      <div className="flex gap-2">
        <Button
          variant="primary"
          pending={pending}
          onClick={async () => {
            setPending(true);
            const res = await fetch("/api/me/delete", { method: "POST" });
            if (res.ok) {
              await authClient.signOut().catch(() => {});
              window.location.href = "/";
            } else setPending(false);
          }}
        >
          Yes, delete everything
        </Button>
        <Button onClick={() => setConfirming(false)}>Keep it</Button>
      </div>
    </div>
  );
}
