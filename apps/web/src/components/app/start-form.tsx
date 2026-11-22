"use client";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { buttonClasses, cx, Heading, Icon, InlineAlert, Text } from "@/components/ui";
import { authClient } from "@/lib/auth-client";
import { turnstileToken } from "./turnstile";

const MAX_BYTES = 5 * 1024 * 1024;

const ERRORS: Record<string, string> = {
  not_a_pdf: "That file isn't a PDF. Export your CV as a PDF and try again.",
  too_large: "That PDF is over 5 MB. Export a smaller copy and try again.",
  rate_limited: "You've uploaded 3 CVs today. Try again tomorrow.",
  turnstile_failed: "We couldn't check you're a person. Reload the page and try again.",
  age_not_confirmed: "Tick the box to confirm you're 18 or over.",
};

/** M2 spec §2.1: 18+, then the CV. Signing up waits until the student wants to save or get alerts. */
export function StartForm({ siteKey }: { siteKey?: string }) {
  const router = useRouter();
  const ids = { age: useId(), file: useId(), error: useId() };
  const turnstileBox = useRef<HTMLDivElement>(null);
  const [adult, setAdult] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function upload(file: File | undefined) {
    setError(undefined);
    if (!file || busy) return;
    if (!adult) return setError(ERRORS.age_not_confirmed);
    if (file.type && file.type !== "application/pdf") return setError(ERRORS.not_a_pdf);
    if (file.size > MAX_BYTES) return setError(ERRORS.too_large);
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
    <div className="flex flex-col gap-4">
      <label htmlFor={ids.age} className="flex cursor-pointer items-center gap-3">
        <input
          id={ids.age}
          type="checkbox"
          checked={adult}
          onChange={(e) => setAdult(e.target.checked)}
          className="size-5 shrink-0 accent-(--color-action-primary)"
        />
        <span className="text-body font-medium">I'm 18 or over</span>
      </label>

      <label
        htmlFor={ids.file}
        aria-disabled={!adult || busy}
        onDragOver={(e) => {
          e.preventDefault();
          if (adult) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void upload(e.dataTransfer.files[0]);
        }}
        className={cx(
          "group flex flex-col gap-4 rounded-shell border border-line bg-surface-raised p-6 sm:flex-row sm:items-center sm:justify-between",
          "transition-[border-color,opacity] duration-(--duration-micro)",
          adult ? "cursor-pointer hover:border-fg-faint" : "cursor-not-allowed opacity-60",
          dragging && "border-action-go",
        )}
      >
        <div>
          <Heading as="p" size="statement">
            {busy ? "Reading your file" : "Drop your CV here"}
          </Heading>
          <Text tone="subtle" className="mt-1">
            PDF, up to 5 MB.
          </Text>
        </div>
        <span
          aria-busy={busy || undefined}
          className={buttonClasses({
            variant: "go",
            size: "lg",
            icon: true,
            className: "self-start group-hover:bg-action-go-hover sm:self-auto",
          })}
        >
          <Icon name="upload" stroke={2} />
          Find my matches
        </span>
        <input
          id={ids.file}
          type="file"
          accept="application/pdf"
          disabled={!adult || busy}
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
