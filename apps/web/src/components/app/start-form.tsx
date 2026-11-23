"use client";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { cx, Heading, Icon, InlineAlert, Text } from "@/components/ui";
import { authClient } from "@/lib/auth-client";
import { TURNSTILE_ACTION } from "@/lib/turnstile-action";
import { turnstileToken } from "./turnstile";

const MAX_BYTES = 5 * 1024 * 1024;

const ERRORS: Record<string, string> = {
  not_a_pdf: "That file isn't a PDF. Export your CV as a PDF and try again.",
  too_large: "That PDF is over 5 MB. Export a smaller copy and try again.",
  rate_limited: "You've uploaded 3 CVs today. Try again tomorrow.",
  turnstile_failed: "We couldn't check you're a person. Reload the page and try again.",
};

/** M2 spec §2.1: the CV first. Signing up waits until the student wants to save or get alerts. */
export function StartForm({ siteKey }: { siteKey?: string }) {
  const router = useRouter();
  const ids = { file: useId(), error: useId() };
  const turnstileBox = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function upload(file: File | undefined) {
    setError(undefined);
    if (!file || busy) return;
    if (file.type && file.type !== "application/pdf") return setError(ERRORS.not_a_pdf);
    if (file.size > MAX_BYTES) return setError(ERRORS.too_large);
    setBusy(true);
    try {
      const token = await turnstileToken(siteKey, turnstileBox.current as HTMLElement, TURNSTILE_ACTION);
      const session = await authClient.getSession();
      if (!session.data) {
        const anon = await authClient.signIn.anonymous();
        if (anon.error) throw new Error("session");
      }
      const body = new FormData();
      body.set("cv", file);
      body.set("sectors", "");
      body.set("turnstileToken", token);
      const res = await fetch("/api/cv", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { cvId?: string; error?: string };
      if (!res.ok || !data.cvId) throw new Error(data.error ?? "upload");
      router.push(`/start/reading?cv=${encodeURIComponent(data.cvId)}`);
    } catch (err) {
      setError(ERRORS[(err as Error).message] ?? "Something went wrong uploading your CV. Try again.");
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <label
        htmlFor={ids.file}
        aria-busy={busy || undefined}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void upload(e.dataTransfer.files[0]);
        }}
        className={cx(
          "relative flex min-h-56 flex-col items-center justify-center gap-4 overflow-hidden rounded-shell border-2 border-dashed p-8 text-center",
          "transition-colors duration-(--duration-micro)",
          "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus",
          busy
            ? "cursor-progress border-line bg-surface-raised"
            : dragging
              ? "cursor-copy border-selected bg-surface-highlight"
              : "cursor-pointer border-line bg-surface-raised hover:border-fg-faint",
        )}
      >
        <span
          className={cx(
            "flex size-16 items-center justify-center rounded-card transition-colors duration-(--duration-micro)",
            dragging || busy ? "bg-selected text-fg-inverse" : "bg-surface-tint text-fg-link",
          )}
        >
          <Icon name="upload" className="size-7" />
        </span>
        <div className="min-w-0 max-w-full">
          <Heading as="p" size="statement">
            {busy ? "Reading your file" : dragging ? "Drop it" : "Drop your CV here"}
          </Heading>
          <Text tone="subtle" className="mt-1">
            {busy
              ? "This takes a few seconds."
              : dragging
                ? "We'll start reading as soon as you let go."
                : "or click to choose one. PDF, up to 5 MB."}
          </Text>
        </div>
        {busy && (
          <span className="absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-surface-sunken" aria-hidden>
            <span className="block h-full w-1/3 bg-selected motion-safe:animate-loader" />
          </span>
        )}
        <input
          id={ids.file}
          type="file"
          accept="application/pdf"
          disabled={busy}
          className="sr-only"
          aria-describedby={error ? ids.error : undefined}
          onChange={(e) => void upload(e.target.files?.[0])}
        />
      </label>
      <div ref={turnstileBox} />
      {error && <InlineAlert id={ids.error}>{error}</InlineAlert>}
    </div>
  );
}
