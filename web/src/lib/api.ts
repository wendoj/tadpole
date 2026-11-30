export const apiURL = process.env.NEXT_PUBLIC_API_URL ?? "https://api.tadpole.work";

export type Tier = {
  priceMinor: number;
  currency: string;
  remainingAtThisPrice?: number;
  nextPriceMinor?: number;
};

export type Machine = { id: string; firstSeen: string; lastSeen: string; active: boolean };

export type License = {
  id: string;
  priceMinor: number;
  currency: string;
  createdAt: string;
  revokedAt?: string;
  machines: Machine[];
};

export function formatPrice(minor: number, currency: string): string {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency, maximumFractionDigits: 0 }).format(
    minor / 100,
  );
}

export async function call<T>(path: string, init?: RequestInit & { session?: string }): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body) headers.set("Content-Type", "application/json");
  if (init?.session) headers.set("Authorization", `Bearer ${init.session}`);
  const response = await fetch(`${apiURL}${path}`, { ...init, headers });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? `request failed (${response.status})`);
  return body as T;
}
