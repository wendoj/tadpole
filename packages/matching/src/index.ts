// Pure scoring functions for the matching funnel (spec §7.2). No I/O.

export const DEFAULT_WEIGHTS = { vector: 0.6, skill: 0.3, recency: 0.1 } as const;
export type Weights = { vector: number; skill: number; recency: number };

const RECENCY_HALF_LIFE_DAYS = 14;
const DAY_MS = 86_400_000;

const norm = (s: string) => s.trim().toLowerCase();

/** Jaccard overlap of two skill lists, case-insensitive. 0 when both are empty. */
export function skillJaccard(a: readonly string[], b: readonly string[]): number {
  const A = new Set(a.map(norm));
  const B = new Set(b.map(norm));
  if (A.size === 0 && B.size === 0) return 0;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / (A.size + B.size - inter);
}

/** Exponential decay on how long ago a job was first seen: 1 now, 0.5 after 14 days. */
export function recencyScore(firstSeenAt: Date, now: Date = new Date()): number {
  const ageDays = Math.max(0, (now.getTime() - firstSeenAt.getTime()) / DAY_MS);
  return 0.5 ** (ageDays / RECENCY_HALF_LIFE_DAYS);
}

export function hybridScore(
  s: { vector: number; skill: number; recency: number },
  w: Weights = DEFAULT_WEIGHTS,
): number {
  return w.vector * s.vector + w.skill * s.skill + w.recency * s.recency;
}

/** Display flag only; never changes the score. */
export function closingSoon(closesAt: Date | null, now: Date = new Date(), days = 7): boolean {
  if (!closesAt) return false;
  const diff = closesAt.getTime() - now.getTime();
  return diff > 0 && diff <= days * DAY_MS;
}

export * from "./study.ts";
