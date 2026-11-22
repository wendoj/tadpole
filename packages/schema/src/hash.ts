import { createHash } from "node:crypto";

/** Keys sorted at every level, so the same value always serialises the same. */
export function stableStringify(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(",")}]`;
  if (v && typeof v === "object") {
    return `{${Object.keys(v)
      .sort()
      .filter((k) => (v as Record<string, unknown>)[k] !== undefined)
      .map((k) => `${JSON.stringify(k)}:${stableStringify((v as Record<string, unknown>)[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(v);
}

/** profiles.profile_hash: keys the rerank cache and tells match rows which profile they came from. */
export const profileHash = (profile: unknown) =>
  createHash("sha256").update(stableStringify(profile)).digest("hex");
