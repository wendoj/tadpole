"use client";

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { call, formatPrice, type Tier } from "@/lib/api";
import { repo } from "./site";
import { Button, ButtonLink } from "./ui";

type Step = { label: string; seats?: number; priceMinor: number };

const firstStep: Step = { label: "First 25", seats: 25, priceMinor: 4900 };

const ladder: Step[] = [
  firstStep,
  { label: "Next 50", seats: 50, priceMinor: 7900 },
  { label: "After that", priceMinor: 12900 },
];

const currency = "GBP";

function currentStepIndex(tier: Tier | null): number {
  const index = ladder.findIndex((step) => step.priceMinor === tier?.priceMinor);
  return Math.max(index, 0);
}

function stepCount(step: Step, position: "sold" | "current" | "upcoming", remaining?: number): string {
  if (!step.seats) return "open";
  if (position === "sold") return "sold out";
  if (position === "upcoming" || remaining === undefined) return `${step.seats} left`;
  return `${step.seats - remaining} of ${step.seats} sold`;
}

function stepFill(step: Step, position: "sold" | "current" | "upcoming", remaining?: number): string {
  if (position === "sold") return "100%";
  if (position === "upcoming" || !step.seats || remaining === undefined) return "0%";
  return `${Math.round(((step.seats - remaining) / step.seats) * 100)}%`;
}

function PriceStep({
  step,
  index,
  current,
  tier,
}: {
  step: Step;
  index: number;
  current: number;
  tier: Tier | null;
}) {
  const position = index < current ? "sold" : index === current ? "current" : "upcoming";
  const remaining = tier?.remainingAtThisPrice;
  const label = position === "current" ? `Now · ${step.label.toLowerCase()}` : step.label;
  const style = { "--fill": stepFill(step, position, remaining) } as CSSProperties;
  return (
    <div className="price-step" data-state={position === "current" ? "current" : "upcoming"}>
      <div className="row">
        <span className="label">{label}</span>
        <span className="count">{stepCount(step, position, remaining)}</span>
      </div>
      <div className="amount">{formatPrice(step.priceMinor, currency)}</div>
      <span className="bar">
        <span style={style} />
      </span>
    </div>
  );
}

export function Pricing() {
  const [tier, setTier] = useState<Tier | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    call<Tier>("/v1/pricing")
      .then(setTier)
      .catch(() => setTier(null));
  }, []);

  async function buy() {
    setBusy(true);
    setError("");
    try {
      const { url } = await call<{ url: string }>("/v1/checkout", { method: "POST" });
      window.location.assign(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "checkout is unavailable");
      setBusy(false);
    }
  }

  const current = currentStepIndex(tier);
  const currentStep = ladder[current] ?? firstStep;
  const price = formatPrice(tier?.priceMinor ?? currentStep.priceMinor, tier?.currency ?? currency);
  const seats = currentStep.seats;
  const remaining = tier?.remainingAtThisPrice;

  return (
    <>
      <div className="pricing-cards">
        <article className="price-card">
          <div className="top">
            <h3>Open source</h3>
          </div>
          <div className="price">
            <span className="amount">£0</span>
            <span className="cadence">AGPL-3.0</span>
          </div>
          <p className="description">Crawl the 73 built-in employers yourself, whenever you like.</p>
          <ul>
            <li>Crawling, on your schedule</li>
            <li>Local search over SQLite</li>
            <li>MCP server for your agent</li>
            <li>Dashboard and applying</li>
          </ul>
          <ButtonLink tone="secondary" href={repo}>
            Install from GitHub
          </ButtonLink>
        </article>
        <article className="price-card" data-emphasis="featured">
          <div className="top">
            <h3>Feed · lifetime</h3>
            {seats && remaining !== undefined && (
              <span className="seats">
                {remaining} of {seats} left at {price}
              </span>
            )}
          </div>
          <div className="price">
            <span className="amount">{price}</span>
            <span className="cadence">once, for life</span>
          </div>
          <p className="description">
            A curated employer list crawled around the clock, synced with one command.
          </p>
          <ul>
            <li>Fresh data around the clock</li>
            <li>Job history: first seen, closed roles</li>
            <li>Semantic search (sends only your search text)</li>
            <li>Up to 3 machines</li>
          </ul>
          <Button tone="solid" onClick={buy} disabled={busy}>
            {busy ? "Opening checkout…" : `Get the feed for ${price}`}
          </Button>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </article>
      </div>
      <div className="price-ladder">
        {ladder.map((step, index) => (
          <PriceStep key={step.label} step={step} index={index} current={current} tier={tier} />
        ))}
      </div>
    </>
  );
}
