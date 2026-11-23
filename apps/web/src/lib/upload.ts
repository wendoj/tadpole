import { createHash, createHmac } from "node:crypto";
import { SECTORS } from "@tadpole/schema";
import { z } from "zod";
import { TURNSTILE_ACTION } from "./turnstile-action";

export const MAX_CV_BYTES = 5 * 1024 * 1024;

export type UploadError =
  | "not_signed_in"
  | "invalid_fields"
  | "turnstile_failed"
  | "rate_limited"
  | "not_a_pdf"
  | "too_large";

export const UPLOAD_ERROR_STATUS: Record<UploadError, number> = {
  not_signed_in: 401,
  invalid_fields: 400,
  turnstile_failed: 403,
  rate_limited: 429,
  not_a_pdf: 415,
  too_large: 413,
};

export const UploadFields = z.object({
  sectors: z
    .string()
    .transform((s) => s.split(",").filter(Boolean))
    .pipe(z.array(z.enum(SECTORS)).max(SECTORS.length)),
  turnstileToken: z.string().max(4096).default(""),
});

export const isPdf = (bytes: Uint8Array) =>
  bytes.length > 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;

export const sha256 = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");

/** A per-day keyed hash, so stored values can't be reversed or linked across days. */
export function ipHash(ip: string, day: string, key: string) {
  return createHmac("sha256", key).update(`${day}|${ip}`).digest("hex");
}

export function clientIp(h: Headers): string {
  return (
    h.get("cf-connecting-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    "unknown"
  );
}

type Siteverify = { success?: boolean; action?: string; hostname?: string };
/**
 * Cloudflare siteverify for the CV upload. A token passes only if it is valid, was issued for
 * TURNSTILE_ACTION, and came from a page on an allowed hostname. Production fails closed when
 * the secret or the hostname list is missing. Development without a secret skips the check,
 * and without TURNSTILE_HOSTNAMES skips the action and hostname checks, because Cloudflare's
 * test keys don't report them.
 */
export async function verifyTurnstile(
  token: string,
  ip: string,
  env: { secret?: string; hostnames?: string; production: boolean },
  send: typeof fetch = fetch,
): Promise<boolean> {
  const allowed = new Set(
    (env.hostnames ?? "")
      .split(",")
      .map((h) => h.trim())
      .filter(Boolean),
  );
  if (!env.secret) return !env.production;
  if (env.production && allowed.size === 0) return false;
  if (!token || token.length > 2048) return false;
  const res = await send("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ secret: env.secret, response: token, remoteip: ip }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  if (!res?.ok) return false;
  const data = (await res.json().catch(() => ({}))) as Siteverify;
  if (data.success !== true) return false;
  if (allowed.size === 0) return true;
  return data.action === TURNSTILE_ACTION && data.hostname !== undefined && allowed.has(data.hostname);
}
