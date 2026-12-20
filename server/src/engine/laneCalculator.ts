import type { WorkloadInput } from "../types/workload.js";
import type { LaneCost, OptimizationAssumptions, TrafficLane } from "../types/optimization.js";
import { getPricingForRequest, toModelSnapshot } from "../data/modelCatalog.js";
import { calculateAllocatedCost, validateTokenAllocation, roundCurrency } from "./costCalculator.js";
import { calculateTokenUsage } from "./tokenCalculator.js";
import { getBatchRequests } from "./strategies/batchProcessing.js";
import { estimateCache } from "./strategies/promptCaching.js";

export function calculateLane(
  workload: WorkloadInput,
  lane: TrafficLane,
  assumptions: OptimizationAssumptions,
  batchEnabled: boolean,
  cacheEnabled: boolean,
): LaneCost {
  const usage = calculateTokenUsage({ ...workload, monthlyRequests: lane.requests });
  const schedule = getPricingForRequest(lane.model, workload.inputTokens);
  const batchRequests = getBatchRequests(lane.requests, workload.batchEligiblePercentage,
    schedule.pricing, batchEnabled);
  const sync = lane.requests - batchRequests;
  const cache = estimateCache(lane.model, schedule, workload, sync, assumptions, cacheEnabled);
  const allocation = {
    standardInputTokens: sync * workload.inputTokens - cache.cachedInputTokens - cache.cacheWriteTokens,
    standardOutputTokens: sync * workload.outputTokens,
    cachedInputTokens: cache.cachedInputTokens,
    batchInputTokens: batchRequests * workload.inputTokens,
    batchOutputTokens: batchRequests * workload.outputTokens,
  };
  // Writes consume input tokens exactly once; validate all other categories against the remainder.
  validateTokenAllocation(allocation,
    usage.monthlyInputTokens - cache.cacheWriteTokens, usage.monthlyOutputTokens);
  const base = calculateAllocatedCost(allocation, schedule.pricing);
  const subtotal = roundCurrency(base.subtotal + cache.cacheWriteCost + cache.cacheStorageCost);
  return {
    ...base, ...allocation, model: toModelSnapshot(lane.model, schedule),
    requests: lane.requests, batchRequests, cacheHitRequests: cache.hits,
    cacheWriteTokens: cache.cacheWriteTokens, cacheWriteCost: cache.cacheWriteCost,
    cacheStorageCost: cache.cacheStorageCost, subtotal, total: subtotal,
  };
}
