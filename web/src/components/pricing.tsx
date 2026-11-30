"use client";

import { useEffect, useState } from "react";
import { call, formatPrice, type Tier } from "@/lib/api";

const ladder = [
  { seats: "First 25", price: "£49" },
  { seats: "Next 50", price: "£79" },
  { seats: "After that", price: "£129" },
];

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

  return (
    <>
      <table>
        <thead>
          <tr>
            <th>Licenses</th>
            <th>Price</th>
          </tr>
        </thead>
        <tbody>
          {ladder.map((row) => (
            <tr key={row.seats}>
              <td>{row.seats}</td>
              <td>{row.price}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {tier && (
        <p>
          Now {formatPrice(tier.priceMinor, tier.currency)}
          {tier.remainingAtThisPrice && tier.nextPriceMinor
            ? `, ${tier.remainingAtThisPrice} left before it rises to ${formatPrice(tier.nextPriceMinor, tier.currency)}`
            : ""}
          .
        </p>
      )}
      <div className="actions">
        <button type="button" className="button" onClick={buy} disabled={busy}>
          {busy ? "Opening checkout…" : "Buy the feed"}
        </button>
      </div>
      {error && <p className="muted">{error}</p>}
    </>
  );
}
