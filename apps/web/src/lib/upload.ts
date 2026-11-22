import { createHash, createHmac } from "node:crypto";
import { SECTORS } from "@tadpole/schema";
import { z } from "zod";

export const MAX_CV_BYTES = 5 * 1024 * 1024;

export type UploadError =
  | "not_signed_in"
  | "age_not_confirmed"
  | "turnstile_failed"
  | "rate_limited"
  | "not_a_pdf"
  | "too_large";

export const UPLOAD_ERROR_STATUS: Record<UploadError, number> = {
  not_signed_in: 401,
  age_not_confirmed: 403,
  turnstile_failed: 403,
  rate_limited: 429,
  not_a_pdf: 415,
  too_large: 413,
};

export const UploadFields = z.object({
  ageConfirmed: z.literal("yes"),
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

export async function verifyTurnstile(
  token: string,
  ip: string,
  secret: string | undefined,
): Promise<boolean> {
  if (!secret) return process.env.NODE_ENV !== "production";
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token, remoteip: ip });
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body,
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  if (!res?.ok) return false;
  const data = (await res.json().catch(() => ({}))) as { success?: boolean };
  return data.success === true;
}
