"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CommandBlock, KeyField } from "@/components/copy";
import { Mascot } from "@/components/mascot";
import { docs } from "@/components/site";
import { ButtonLink, NumberedStep, StatusChip } from "@/components/ui";
import { call } from "@/lib/api";

const pollEveryMs = 2000;
const giveUpAfter = 30;

function Pending({ status }: { status: string }) {
  return (
    <>
      <div className="badge-row">
        <Mascot state="searching" />
        <StatusChip status="waiting">Confirming payment</StatusChip>
      </div>
      <h1 className="page-title">Thank you.</h1>
      <p className="page-lead" role="status">
        {status}
      </p>
    </>
  );
}

function Ready({ licenseKey }: { licenseKey: string }) {
  return (
    <>
      <div className="badge-row">
        <Mascot state="found" />
        <StatusChip status="approved">Payment received</StatusChip>
      </div>
      <h1 className="page-title">Your feed key is ready.</h1>
      <p className="page-lead">
        Lifetime license. Use it on up to 3 machines. It is shown once here and once in your email.
      </p>
      <div className="panel key-panel">
        <div className="panel-head">
          <h2>License key</h2>
          <span>Shown in full once. Copy it now.</span>
        </div>
        <KeyField licenseKey={licenseKey} />
        <div className="divider">
          <h2>Sync it on this machine</h2>
          <CommandBlock command={`tadpole sync --key ${licenseKey}`} />
          <p className="hint">
            The first sync pulls the curated employer list and its job history. After that, tadpole checks for
            changes around the clock.
          </p>
        </div>
      </div>
      <ol className="next-steps">
        <NumberedStep number="01" title="Run the sync above" text="About a minute on a normal connection." />
        <NumberedStep
          number="02"
          title="Ask your agent something new"
          text="“Which roles I saved last week have closed?” now has an answer."
        />
        <NumberedStep
          number="03"
          title="Add your other machines"
          text="Two more seats on this key. Manage them any time."
        />
      </ol>
      <div className="button-row">
        <ButtonLink tone="solid" href="/license">
          Manage license
        </ButtonLink>
        <ButtonLink tone="ghost" href={docs}>
          Read the feed docs
        </ButtonLink>
      </div>
    </>
  );
}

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

  return key ? <Ready licenseKey={key} /> : <Pending status={status} />;
}
