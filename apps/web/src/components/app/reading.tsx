"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { buttonClasses, Heading, Icon, InlineAlert, Text } from "@/components/ui";

type Status = { status: string; profileReady: boolean; confirmed: boolean };

const POLL_MS = 1_500;
const SLOW_AFTER_MS = 45_000;

/** M2 spec §2.2: steps appear in the past tense as they finish. */
export function Reading({ cvId }: { cvId: string }) {
  const router = useRouter();
  const [s, setS] = useState<Status>();
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    let alive = true;
    const started = Date.now();
    const tick = async () => {
      const res = await fetch(`/api/cv/${encodeURIComponent(cvId)}/status`, { cache: "no-store" }).catch(
        () => null,
      );
      const next = res?.ok ? ((await res.json()) as Status) : undefined;
      if (!alive) return;
      if (next) setS(next);
      if (next?.profileReady && next.status === "parsed") return router.replace("/start/confirm");
      if (next && ["needs_ocr", "failed"].includes(next.status)) return;
      setSlow(Date.now() - started > SLOW_AFTER_MS);
      setTimeout(tick, POLL_MS);
    };
    void tick();
    return () => {
      alive = false;
    };
  }, [cvId, router]);

  if (s?.status === "needs_ocr" || s?.status === "failed") {
    return (
      <div className="mt-6">
        <Heading as="h1" size="title">
          {s.status === "needs_ocr" ? "This looks like a scan" : "We couldn't read that PDF"}
        </Heading>
        <Text tone="subtle" className="mt-2">
          Upload a PDF exported from Word or Google Docs, so we can read the text.
        </Text>
        <Link href="/start" className={buttonClasses({ variant: "primary", className: "mt-5" })}>
          Upload a different file
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6" aria-live="polite">
      <Heading as="h1" size="title">
        Reading your CV
      </Heading>
      <ul className="mt-4 flex flex-col gap-2 text-body">
        <li className="flex items-center gap-2">
          <Icon name="check" className="text-fg-ok" /> Uploaded your CV
        </li>
        <li className="flex items-center gap-2 text-fg-subtle">
          <Icon name="wait" /> Picking out your education, experience and skills
        </li>
      </ul>
      {slow && (
        <InlineAlert tone="warn" className="mt-5">
          This is taking longer than usual. Keep this page open, it will move on by itself.
        </InlineAlert>
      )}
    </div>
  );
}
