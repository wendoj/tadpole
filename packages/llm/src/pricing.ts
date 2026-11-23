/**
 * On-demand USD per million tokens, checked against AWS list prices in November 2026.
 * The `eu.` Claude profile costs 10% over the global price for keeping requests in the EU.
 * Update this when a model or price changes; unknown models are recorded at zero cost.
 */
const PRICES: Record<string, { input: number; output: number }> = {
  "eu.anthropic.claude-haiku-4-5-20251001-v1:0": { input: 1.1, output: 5.5 },
  "amazon.nova-lite-v1:0": { input: 0.06, output: 0.24 },
};

export const isPriced = (model: string) => model in PRICES;

/** Cost of one call in micro-USD, as stored in llm_calls.cost_micro_usd. */
export function costMicroUsd(model: string, inputTokens: number, outputTokens: number): number {
  const p = PRICES[model];
  return p ? Math.round(inputTokens * p.input + outputTokens * p.output) : 0;
}
