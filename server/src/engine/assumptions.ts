import {
  DEFAULT_CACHE_HIT_RATE_PERCENTAGE,
  DEFAULT_ROUTING_PERCENTAGE,
} from "../constants/optimization.js";
import type { OptimizationAssumptions } from "../types/optimization.js";
import { validatePercentage, validateTokenCount } from "./tokenCalculator.js";

export const DEFAULT_ASSUMPTIONS: OptimizationAssumptions = {
  cacheHitRatePercentage: DEFAULT_CACHE_HIT_RATE_PERCENTAGE,
  routingPercentage: DEFAULT_ROUTING_PERCENTAGE,
  minimumCachePrefixTokens: 1024,
  explicitCacheRetentionHours: 1,
  crossProviderAllowed: true,
  candidateContextBudgetTokens: 16000,
};

export function resolveAssumptions(
  overrides: Partial<OptimizationAssumptions> = {},
): OptimizationAssumptions {
  const a = { ...DEFAULT_ASSUMPTIONS, ...overrides };
  validatePercentage(a.cacheHitRatePercentage, "Cache hit rate");
  validatePercentage(a.routingPercentage, "Routing percentage");
  // Routing must leave some requests on the current model.
  if (a.routingPercentage >= 100) throw new RangeError("Routing must be below 100%.");
  validateTokenCount(a.minimumCachePrefixTokens, "Cache screening minimum");
  validateTokenCount(a.candidateContextBudgetTokens, "Candidate context budget");
  if (a.minimumCachePrefixTokens === 0 || a.candidateContextBudgetTokens === 0) {
    throw new RangeError("Screening limits must be positive.");
  }
  if (!Number.isFinite(a.explicitCacheRetentionHours) ||
      a.explicitCacheRetentionHours < 1 || a.explicitCacheRetentionHours > 720) {
    throw new RangeError("Explicit cache retention must be 1–720 hours.");
  }
  if (typeof a.crossProviderAllowed !== "boolean") {
    throw new TypeError("crossProviderAllowed must be boolean.");
  }
  return a;
}

export function describeAssumptions(a: OptimizationAssumptions): readonly string[] {
  return [
    "Monthly estimates use the provided average text token counts per request; actual tokenization, lengths, reasoning tokens, and tier thresholds may vary.",
    "Base scenario assumes uncached, non-batch usage at the catalog's public rates. Tool charges, taxes, provider credits, and migration costs are excluded.",
    `Routing models ${a.routingPercentage}% of requests as easy: a scenario, not a classifier or measured quality distribution. The routed candidate still must satisfy the workload quality requirement.`,
    `Caching models ${a.cacheHitRatePercentage}% hits on the repeated prefix of non-batch requests, at least one cold miss, and a ${a.minimumCachePrefixTokens}-token project screening floor. Verify provider-specific eligibility, TTL and actual hit rate.`,
    `Write-priced caches charge each modeled miss at the shortest documented retention. Explicit storage assumes one cache per miss retained ${a.explicitCacheRetentionHours} hour(s); verify the provider's creation and storage billing.`,
    "Batch applies only to the declared deferrable share, assuming the provider's delivery window is acceptable; cached and batch tokens never overlap.",
    `Replacement/routing candidates are screened to ${a.candidateContextBudgetTokens} total average tokens. This is a conservative project policy, not a verified model context limit. Validate exact model limits and workload quality before migration.`,
    a.crossProviderAllowed ? "Cross-provider alternatives are allowed; migration, security, compliance, and tokenization must be evaluated." : "Cross-provider alternatives are excluded.",
    "Meterline is fictional. If explicitly enabled, its assumed 20% discount is applied once to the remaining token charges, excluding explicit cache storage. It is not a real vendor quote.",
    "For each line the engine compares keeping, full replacement, and split-routing scenarios (never replacement and routing together), with optional batch/cache. Cheapest non-increasing scenario wins.",
    "Contribution order: replacement OR routing, then batch, then cache on the remaining synchronous traffic, then committed capacity.",
  ];
}
