import type { ModelDefinition, PricingSchedule } from "../../types/model.js";
import type { WorkloadInput } from "../../types/workload.js";
import type { OptimizationAssumptions } from "../../types/optimization.js";
import { calculateRepeatedPrefixTokens, validateTokenCount } from "../tokenCalculator.js";
import { calculateTokenCost, roundCurrency } from "../costCalculator.js";
import { TOKENS_PER_MILLION } from "../../constants/optimization.js";

export interface CacheAllocation {
  readonly hits: number;
  readonly cachedInputTokens: number;
  readonly cacheWriteTokens: number;
  readonly cacheWriteCost: number;
  readonly cacheStorageCost: number;
}

const empty: CacheAllocation = {
  hits: 0, cachedInputTokens: 0, cacheWriteTokens: 0, cacheWriteCost: 0, cacheStorageCost: 0,
};

export function estimateCache(
  model: ModelDefinition,
  schedule: PricingSchedule,
  workload: WorkloadInput,
  synchronousRequests: number,
  assumptions: OptimizationAssumptions,
  enabled: boolean,
): CacheAllocation {
  const policy = model.pricingPolicy;
  const p = schedule.pricing;
  const prefix = calculateRepeatedPrefixTokens(workload.inputTokens, workload.repeatedPrefixPercentage);
  if (!enabled || synchronousRequests < 2 || prefix < assumptions.minimumCachePrefixTokens ||
      p.cachedInputPerMillion === null || policy.cacheKind === "unverified") return empty;
  const hits = Math.min(synchronousRequests - 1,
    Math.floor(synchronousRequests * (assumptions.cacheHitRatePercentage / 100)));
  if (hits === 0) return empty;
  const misses = synchronousRequests - hits;
  const cachedInputTokens = hits * prefix;
  const missTokens = misses * prefix;
  validateTokenCount(cachedInputTokens, "Cache-hit tokens");
  validateTokenCount(missTokens, "Cache-miss tokens");
  let cacheWriteTokens = 0;
  let cacheWriteCost = 0;
  let cacheStorageCost = 0;

  if (policy.cacheKind === "write-priced") {
    const rate = [...schedule.cacheWriteRates]
      .sort((a, b) => a.retentionMinutes - b.retentionMinutes)[0];
    if (!rate) return empty;
    cacheWriteTokens = missTokens;
    cacheWriteCost = roundCurrency(calculateTokenCost(cacheWriteTokens, rate.perMillion));
  } else if (policy.cacheKind === "storage-priced") {
    if (policy.cacheStoragePerMillionPerHour === null) return empty;
    // Conservative scenario: uncached misses pay standard input, plus one cache per miss.
    cacheStorageCost = roundCurrency(
      (missTokens / TOKENS_PER_MILLION) * assumptions.explicitCacheRetentionHours *
      policy.cacheStoragePerMillionPerHour,
    );
  }

  const without = calculateTokenCost(synchronousRequests * prefix, p.inputPerMillion);
  const withCache = calculateTokenCost(cachedInputTokens, p.cachedInputPerMillion) +
    calculateTokenCost(missTokens - cacheWriteTokens, p.inputPerMillion) +
    cacheWriteCost + cacheStorageCost;
  if (withCache >= without) return empty;
  return { hits, cachedInputTokens, cacheWriteTokens, cacheWriteCost, cacheStorageCost };
}
