"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { call } from "@/lib/api";

const pollEveryMs = 2000;
const giveUpAfter = 30;

export function Reveal() {
  const session = useSearchParams().get("session_id") ?? "";
  const [key, setKey] = useState("");
  const [status, setStatus] = useState("Confirming your payment…");

  useEffect(() => {
    if (!session) {
      setStatus("This page needs the link Stripe sent you here with.");
      return;
    }
    let attempts = 0;
    const timer = setInterval(async () => {
      attempts++;
      try {
        const result = await call<{ key: string }>(
          `/v1/checkout/result?session_id=${encodeURIComponent(session)}`,
        );
        setKey(result.key);
        clearInterval(timer);
      } catch {
        if (attempts >= giveUpAfter) {
          setStatus("Your key is on its way by email. It can take a minute or two.");
          clearInterval(timer);
        }
      }
    }, pollEveryMs);
    return () => clearInterval(timer);
  }, [session]);

  if (!key) return <p className="muted">{status}</p>;
  return (
    <>
      <p>Your license key. It is shown once here and once in your email.</p>
      <pre>{key}</pre>
      <p>Connect it on each machine (up to three):</p>
      <pre>tadpole sync --key {key}</pre>
    </>
  );
}
