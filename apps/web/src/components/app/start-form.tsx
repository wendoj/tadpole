"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { Checkbox, cx, Heading, Icon, InlineAlert, Meta, Text } from "@/components/ui";
import { authClient } from "@/lib/auth-client";
import { turnstileToken } from "./turnstile";

const MAX_BYTES = 5 * 1024 * 1024;

const ERRORS: Record<string, string> = {
  not_a_pdf: "That file isn't a PDF. Export your CV as a PDF and try again.",
  too_large: "That PDF is over 5 MB. Export a smaller copy and try again.",
  rate_limited: "You've uploaded 3 CVs today. Try again tomorrow.",
  turnstile_failed: "We couldn't check you're a person. Reload the page and try again.",
  age_not_confirmed: "Tick the box to confirm you're 18 or over, and we'll start straight away.",
};

/** M2 spec §2.1: 18+, then the CV. Signing up waits until the student wants to save or get alerts. */
export function StartForm({ siteKey }: { siteKey?: string }) {
  const router = useRouter();
  const ids = { file: useId(), error: useId() };
  const turnstileBox = useRef<HTMLDivElement>(null);
  const [adult, setAdult] = useState(false);
  const [held, setHeld] = useState<File>();
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function upload(file: File | undefined, isAdult = adult) {
    setError(undefined);
    if (!file || busy) return;
    if (file.type && file.type !== "application/pdf") return setError(ERRORS.not_a_pdf);
    if (file.size > MAX_BYTES) return setError(ERRORS.too_large);
    // Keep the file and start once the box is ticked, so nobody has to choose it twice.
    if (!isAdult) {
      setHeld(file);
      return setError(ERRORS.age_not_confirmed);
    }
    setHeld(undefined);
    setBusy(true);
    try {
      const token = await turnstileToken(siteKey, turnstileBox.current as HTMLElement);
      const session = await authClient.getSession();
      if (!session.data) {
        const anon = await authClient.signIn.anonymous();
        if (anon.error) throw new Error("session");
      }
      const body = new FormData();
      body.set("cv", file);
      body.set("ageConfirmed", "yes");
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
          <Icon name={held ? "doc" : "upload"} className="size-7" />
        </span>
        <div className="min-w-0 max-w-full">
          <Heading as="p" size="statement" className={cx(held && "truncate")}>
            {busy ? "Reading your file" : held ? held.name : dragging ? "Drop it" : "Drop your CV here"}
          </Heading>
          <Text tone="subtle" className="mt-1">
            {busy
              ? "This takes a few seconds."
              : held
                ? "Tick the box below and we'll start."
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
      <Checkbox
        checked={adult}
        invalid={Boolean(held) && !adult}
        onChange={(next) => {
          setAdult(next);
          if (next && held) void upload(held, true);
        }}
      >
        I'm 18 or over
      </Checkbox>
      <Meta tone="subtle" weight="regular">
        By uploading you agree to our{" "}
        <Link href="/terms" className="underline underline-offset-2 hover:text-fg">
          terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-fg">
          privacy notice
        </Link>
        .
      </Meta>
      <div ref={turnstileBox} />
      {error && <InlineAlert id={ids.error}>{error}</InlineAlert>}
    </div>
  );
}
