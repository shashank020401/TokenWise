import type { ModelDefinition, ModelSnapshot, QualityTier } from "./model.js";
import type { CostBreakdown, SavingsMetrics, TokenUsage } from "./workload.js";
import type { OptimizationStrategy } from "../constants/optimization.js";

export interface OptimizationAssumptions {
  /** Scenario inputs, not provider guarantees. */
  readonly cacheHitRatePercentage: number;
  readonly routingPercentage: number;
  readonly minimumCachePrefixTokens: number;
  readonly explicitCacheRetentionHours: number;
  readonly crossProviderAllowed: boolean;
  /** Conservative screening budget, not a provider context limit. */
  readonly candidateContextBudgetTokens: number;
}

export interface TrafficLane {
  readonly model: ModelDefinition;
  readonly requests: number;
}

export interface LaneCost extends CostBreakdown {
  readonly model: ModelSnapshot;
  readonly requests: number;
  readonly batchRequests: number;
  readonly cacheHitRequests: number;
  readonly standardInputTokens: number;
  readonly standardOutputTokens: number;
  readonly cachedInputTokens: number;
  readonly cacheWriteTokens: number;
  readonly batchInputTokens: number;
  readonly batchOutputTokens: number;
  readonly cacheWriteCost: number;
  readonly cacheStorageCost: number;
}

export interface StrategyResult {
  readonly strategy: OptimizationStrategy;
  readonly status: "applied" | "skipped" | "disabled";
  readonly beforeMonthlyCost: number;
  readonly afterMonthlyCost: number;
  readonly monthlySavings: number;
  readonly reason: string;
}

export interface ModelAlternative {
  readonly model: ModelSnapshot;
  readonly qualityTier: QualityTier;
  readonly monthlyCost: number;
  readonly monthlySavings: number;
  readonly rationale: string;
  readonly tradeOff: string;
}

export interface WorkloadOptimization {
  readonly name: string;
  readonly currentModel: ModelSnapshot;
  readonly currentCost: CostBreakdown;
  readonly optimizedCost: number;
  readonly usage: TokenUsage;
  readonly route: "keep" | "replace" | "route";
  readonly lanes: readonly LaneCost[];
  readonly strategies: readonly StrategyResult[];
  readonly alternatives: readonly ModelAlternative[];
  readonly savings: SavingsMetrics;
  readonly warnings: readonly string[];
}

export interface OptimizationSummary {
  readonly catalogVersion: string;
  readonly engineVersion: string;
  readonly workloads: readonly WorkloadOptimization[];
  readonly savings: SavingsMetrics;
  readonly contributions: Readonly<Record<OptimizationStrategy, number>>;
  readonly assumptions: readonly string[];
  readonly warnings: readonly string[];
  readonly showMeterlinePromotion: boolean;
  readonly showPricingUpdates: boolean;
}
