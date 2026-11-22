"use client";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { buttonClasses, cx, Heading, Icon, InlineAlert, Text } from "@/components/ui";
import { authClient } from "@/lib/auth-client";
import { turnstileToken } from "./turnstile";

const MAX_BYTES = 5 * 1024 * 1024;

const SECTORS = [
  { id: "tech", label: "Tech" },
  { id: "quant", label: "Quant and trading" },
  { id: "finance", label: "Finance and banking" },
  { id: "consulting", label: "Consulting" },
  { id: "other", label: "Something else" },
] as const;

const ERRORS: Record<string, string> = {
  not_a_pdf: "That file isn't a PDF. Export your CV as a PDF and try again.",
  too_large: "That PDF is over 5 MB. Export a smaller copy and try again.",
  rate_limited: "You've uploaded 3 CVs today. Try again tomorrow.",
  turnstile_failed: "We couldn't check you're a person. Reload the page and try again.",
  age_not_confirmed: "Tick the box to confirm you're 18 or over.",
};

type Props = { coverage: Record<string, number>; siteKey?: string };

/** M2 spec §2.1: sector, 18+, CV. Signing up waits until the student wants to save or get alerts. */
export function StartForm({ coverage, siteKey }: Props) {
  const router = useRouter();
  const ids = { age: useId(), file: useId(), error: useId(), sectors: useId() };
  const turnstileBox = useRef<HTMLDivElement>(null);
  const [sectors, setSectors] = useState<string[]>([]);
  const [adult, setAdult] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [coverageOk, setCoverageOk] = useState(false);

  const uncovered = sectors.length > 0 && sectors.every((s) => (coverage[s] ?? 0) === 0);
  const needsCoverageNotice = uncovered && !coverageOk;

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
      body.set("sectors", sectors.join(","));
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
    <div className="flex flex-col gap-5 rounded-card bg-surface-page p-6 text-fg sm:p-8">
      <fieldset aria-describedby={ids.sectors}>
        <legend className="text-label font-medium">What kind of roles?</legend>
        <p id={ids.sectors} className="sr-only">
          Pick any that apply.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {SECTORS.map((s) => {
            const on = sectors.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setCoverageOk(false);
                  setSectors((cur) => (on ? cur.filter((x) => x !== s.id) : [...cur, s.id]));
                }}
                className={cx(
                  "h-8 rounded-full border px-3 text-label font-medium transition-colors duration-(--duration-micro)",
                  on ? "border-fg bg-fg text-fg-inverse" : "border-line bg-surface-raised hover:bg-hover",
                )}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      {needsCoverageNotice ? (
        <div className="rounded-panel bg-surface-warn p-4 text-fg-warn">
          <Text>
            We cover tech and quant employers today. Banks, the Big 4 and consulting firms are coming, so
            there may be few matches for you yet.
          </Text>
          <button
            type="button"
            onClick={() => setCoverageOk(true)}
            className={buttonClasses({ variant: "secondary", className: "mt-3" })}
          >
            Continue anyway
          </button>
        </div>
      ) : (
        <>
          <label htmlFor={ids.age} className="flex cursor-pointer items-start gap-3">
            <input
              id={ids.age}
              type="checkbox"
              checked={adult}
              onChange={(e) => setAdult(e.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-(--color-action-primary)"
            />
            <span>
              <span className="text-body font-medium">I'm 18 or over</span>
              <span className="block text-body-sm text-fg-subtle">
                tadpole is for students aged 18 and over.
              </span>
            </span>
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
              "group flex flex-col gap-4 rounded-panel border-2 border-dashed p-5 sm:flex-row sm:items-center sm:justify-between",
              "transition-colors duration-(--duration-micro)",
              adult ? "cursor-pointer border-line" : "cursor-not-allowed border-line opacity-60",
              dragging && "border-action-go bg-surface-raised",
            )}
          >
            <div>
              <Heading as="p" size="statement">
                {busy ? "Uploading your CV" : "Drop your CV here"}
              </Heading>
              <Text tone="subtle" className="mt-1">
                A PDF exported from Word or Google Docs, up to 5 MB. No account needed.
              </Text>
            </div>
            <span
              className={buttonClasses({
                variant: "go",
                size: "lg",
                icon: true,
                className: "self-start group-hover:bg-action-go-hover sm:self-auto",
              })}
            >
              <Icon name="upload" stroke={2} />
              {busy ? "Uploading…" : "Find my matches"}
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
        </>
      )}
      <div ref={turnstileBox} />
      {error && <InlineAlert id={ids.error}>{error}</InlineAlert>}
    </div>
  );
}
