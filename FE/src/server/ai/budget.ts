import "server-only";
import type { AiUsage } from "./provider";

// Spend is counted in integer micro-USD (1 USD = 1_000_000) so repeated additions never drift. Prices are USD per million
// tokens expressed in micro-USD. The default table is a cached snapshot (2026-11-03): verify it against the provider's
// pricing page before real use, and pass an explicit table to override it. Every price and count is validated, so a bad
// value fails closed instead of turning the caps into NaN comparisons that are always false.
export type ModelPrice = Readonly<{ inputPerMTok: number; outputPerMTok: number; cacheReadPerMTok?: number; cacheWritePerMTok?: number }>;
export type PriceTable = Readonly<Record<string, ModelPrice>>;

export const defaultPrices: PriceTable = Object.freeze({
  "claude-haiku-5-5": Object.freeze({ inputPerMTok: 100_000, outputPerMTok: 500_000 }),
  "claude-sonnet-5-6": Object.freeze({ inputPerMTok: 2_000_000, outputPerMTok: 10_000_000, cacheReadPerMTok: 100_000 }),
  "claude-sonnet-5-5": Object.freeze({ inputPerMTok: 2_000_000, outputPerMTok: 10_000_000, cacheReadPerMTok: 100_000 }),
  "claude-opus-5-5": Object.freeze({ inputPerMTok: 4_000_000, outputPerMTok: 20_000_000, cacheReadPerMTok: 200_000 }),
});

export const maxTokensPerBucket = 100_000_000;
export class BudgetError extends Error { constructor(message: string) { super(message); this.name = "BudgetError"; } }

const safeCount = (value: unknown, label: string, max = Number.MAX_SAFE_INTEGER): number => {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0 || value > max) throw new BudgetError(`${label} must be a non-negative safe integer`);
  return value;
};

function validatePrices(prices: PriceTable): void {
  for (const model of Object.keys(prices)) {
    const price = prices[model] as ModelPrice | undefined;
    if (!price) throw new BudgetError("Invalid price table");
    for (const [field, required] of [["inputPerMTok", true], ["outputPerMTok", true], ["cacheReadPerMTok", false], ["cacheWritePerMTok", false]] as const) {
      const value = (price as Record<string, unknown>)[field];
      if (value === undefined && !required) continue;
      safeCount(value, "price", 1_000_000_000);
      if (required && value === 0) throw new BudgetError("Input and output prices must be positive");
    }
  }
}

const priceOf = (prices: PriceTable, model: string): ModelPrice => {
  const price = Object.hasOwn(prices, model) ? prices[model] : undefined;
  if (!price) throw new BudgetError("Unknown model: no price is configured"); // never treat an unpriced model as free
  return price;
};

// Rounds up so the ledger can only over-count spend. A product beyond 2^53 would silently lose precision, so it is refused.
const cost = (tokens: number, perMTok: number): number => {
  const product = tokens * perMTok;
  if (!Number.isSafeInteger(product)) throw new BudgetError("Cost overflow");
  return Math.ceil(product / 1_000_000);
};

export function costMicroUsd(prices: PriceTable, model: string, usage: AiUsage): number {
  const price = priceOf(prices, model);
  if (typeof usage !== "object" || usage === null) throw new BudgetError("Usage is missing");
  const total =
    cost(safeCount(usage.inputTokens, "inputTokens", maxTokensPerBucket), price.inputPerMTok) +
    cost(safeCount(usage.outputTokens, "outputTokens", maxTokensPerBucket), price.outputPerMTok) +
    cost(safeCount(usage.cacheReadTokens ?? 0, "cacheReadTokens", maxTokensPerBucket), price.cacheReadPerMTok ?? price.inputPerMTok) +
    // Cache writes are billed at a premium and the real rate is not in the snapshot: assume double the input price unless set.
    cost(safeCount(usage.cacheWriteTokens ?? 0, "cacheWriteTokens", maxTokensPerBucket), price.cacheWritePerMTok ?? price.inputPerMTok * 2);
  if (!Number.isSafeInteger(total)) throw new BudgetError("Cost overflow");
  return total;
}

/** Worst-case cost of one call attempt: the pessimistic input estimate plus the full output allowance. */
export const maxCallCostMicroUsd = (prices: PriceTable, model: string, estimatedInputTokens: number, maxOutputTokens: number): number =>
  costMicroUsd(prices, model, { inputTokens: estimatedInputTokens, outputTokens: maxOutputTokens });

export type BudgetStatus = "ok" | "budget_exhausted";
export type LedgerSnapshot = Readonly<{ runSpentMicroUsd: number; totalSpentMicroUsd: number; inflightMicroUsd: number; runCapMicroUsd: number; totalCapMicroUsd: number }>;
export type Settlement = Readonly<{ costMicroUsd: number; status: BudgetStatus; usageValid: boolean }>;

/** Money held for one in-flight attempt. Exactly one of settle, settleWorstCase or release takes effect; later calls are no-ops. */
export interface Reservation {
  /**
   * Replaces the hold with the real cost: the larger of the price table and the provider's own figure. Unusable usage or figure
   * is charged at the held worst case and the ledger is closed (fail closed).
   */
  settle(model: string, usage: AiUsage, reportedMicroUsd?: number): Settlement;
  /** Charges the whole hold: the attempt may have been billed but its usage is unknown (a client-side timeout). */
  settleWorstCase(reportedMicroUsd?: number): void;
  /** Gives the hold back: the attempt was not billed. A cost the provider reports anyway is still recorded. */
  release(reportedMicroUsd?: number): void;
}

export interface Ledger {
  readonly prices: PriceTable;
  /** Synchronously holds `maxMicroUsd` against both caps (counting other in-flight holds). Null when it would not fit. */
  reserve(maxMicroUsd: number): Reservation | null;
  snapshot(): LedgerSnapshot;
}

export function createLedger(options: Readonly<{ prices?: PriceTable; runCapMicroUsd: number; totalCapMicroUsd: number; totalSpentMicroUsd?: number }>): Ledger {
  const prices = options.prices ?? defaultPrices;
  validatePrices(prices);
  const runCap = safeCount(options.runCapMicroUsd, "runCapMicroUsd");
  const totalCap = safeCount(options.totalCapMicroUsd, "totalCapMicroUsd");
  let run = 0, inflight = 0, closed = false;
  let total = safeCount(options.totalSpentMicroUsd ?? 0, "totalSpentMicroUsd");
  const status = (): BudgetStatus => (closed || run >= runCap || total >= totalCap ? "budget_exhausted" : "ok");
  return {
    prices,
    reserve(maxMicroUsd) {
      const hold = safeCount(maxMicroUsd, "maxMicroUsd");
      if (closed || run + inflight + hold > runCap || total + inflight + hold > totalCap) return null;
      inflight += hold;
      let done = false;
      const finish = (charge: number) => { if (done) return false; done = true; inflight -= hold; run += charge; total += charge; return true; };
      // A failed attempt's figure can only add to what we charge; a nonsense one is ignored.
      const reportedCharge = (value: number | undefined): number => (value !== undefined && Number.isSafeInteger(value) && value > 0 ? value : 0);
      return {
        settle(model, usage, reportedMicroUsd) {
          let spent: number, usageValid = true;
          try {
            spent = Math.max(costMicroUsd(prices, model, usage), reportedMicroUsd === undefined ? 0 : safeCount(reportedMicroUsd, "reportedMicroUsd"));
          } catch { spent = hold; usageValid = false; closed = true; }
          return finish(spent) ? { costMicroUsd: spent, status: status(), usageValid } : { costMicroUsd: 0, status: status(), usageValid };
        },
        settleWorstCase(reportedMicroUsd) { finish(Math.max(hold, reportedCharge(reportedMicroUsd))); },
        release(reportedMicroUsd) { finish(reportedCharge(reportedMicroUsd)); },
      };
    },
    snapshot: () => ({ runSpentMicroUsd: run, totalSpentMicroUsd: total, inflightMicroUsd: inflight, runCapMicroUsd: runCap, totalCapMicroUsd: totalCap }),
  };
}
