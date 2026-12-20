import { randomUUID } from "node:crypto";
import { isLocalEmailEnabled } from "./emailProtection.js";
import { PRICING_VERIFIED_AT } from "../data/modelCatalog.js";
import { PROVIDER_NAMES } from "../constants/providers.js";
import { DEFAULT_ASSUMPTIONS } from "../engine/assumptions.js";
import { getResultMessaging } from "../engine/savingsCalculator.js";
import type {
  OptimizationRequest,
  WorkloadInput,
  CostBreakdown,
} from "../types/workload.js";
import type {
  OptimizationSummary,
  WorkloadOptimization,
  StrategyResult,
} from "../types/optimization.js";
import type { ModelSnapshot } from "../types/model.js";
import type {
  OptimizationReport,
  WorkloadResult,
  StrategySavings,
  PricingSource,
} from "../contracts/types/results.js";

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const pct = (n: number, d: number) => (d > 0 ? (n / d) * 100 : 0);
const snap = (m: ModelSnapshot) => ({
  ...m,
  verifiedAt: new Date(m.verifiedAt).toISOString(),
});
const strategy = (s: StrategyResult): StrategySavings => ({
  strategy: s.strategy,
  enabled: s.status !== "disabled",
  applied: s.status === "applied",
  costBefore: s.beforeMonthlyCost,
  costAfter: s.afterMonthlyCost,
  monthlySavings: s.monthlySavings,
  annualSavings: s.monthlySavings * 12,
  savingsPercentage: pct(s.monthlySavings, s.beforeMonthlyCost),
  affectedWorkloads: s.status === "applied" ? 1 : 0,
  explanation: s.reason,
  limitations: [],
});
function mapWorkload(
  w: WorkloadInput,
  r: WorkloadOptimization,
): WorkloadResult {
  const lanes = r.lanes;
  const first = lanes[0];
  if (!first) throw new Error("No optimization lanes");
  const get = (id: StrategyResult["strategy"]) => {
    const s = r.strategies.find((x) => x.strategy === id);
    if (!s) throw new Error("Missing strategy");
    return s;
  };
  const cached = sum(lanes.map((x) => x.cachedInputTokens));
  const batchRequests = sum(lanes.map((x) => x.batchRequests));
  const batchInput = sum(lanes.map((x) => x.batchInputTokens));
  const batchOutput = sum(lanes.map((x) => x.batchOutputTokens));
  const storage = sum(lanes.map((x) => x.cacheStorageCost));
  const discount = sum(lanes.map((x) => x.committedCapacityDiscount));
  const inputCost = sum(
    lanes.map((x) => x.inputCost + x.cacheWriteCost + x.cacheStorageCost),
  );
  const optimizedCost: CostBreakdown = {
    currency: "USD",
    inputCost,
    outputCost: sum(lanes.map((x) => x.outputCost)),
    cachedInputCost: sum(lanes.map((x) => x.cachedInputCost)),
    batchInputCost: sum(lanes.map((x) => x.batchInputCost)),
    batchOutputCost: sum(lanes.map((x) => x.batchOutputCost)),
    subtotal: sum(lanes.map((x) => x.subtotal)),
    committedCapacityDiscount: discount,
    total: r.optimizedCost,
  };
  const cache = get("prompt-caching"),
    batch = get("batch-processing"),
    routing = get("smart-routing"),
    commit = get("committed-capacity");
  const cacheLane = lanes.find((x) => x.cachedInputTokens > 0) ?? first;
  const batchLane = lanes.find((x) => x.batchRequests > 0) ?? first;
  // A single-rate UI cannot display the exact price of every routed lane; use token-weighted effective rates for billed categories.
  const cachePrice =
    cached > 0
      ? (optimizedCost.cachedInputCost / cached) * 1e6
      : cacheLane.model.pricing.cachedInputPerMillion;
  const batchInPrice =
    batchInput > 0
      ? (optimizedCost.batchInputCost / batchInput) * 1e6
      : batchLane.model.pricing.batchInputPerMillion;
  const batchOutPrice =
    batchOutput > 0
      ? (optimizedCost.batchOutputCost / batchOutput) * 1e6
      : batchLane.model.pricing.batchOutputPerMillion;
  const eligibleCost = Math.max(0, optimizedCost.subtotal - storage);
  return {
    id: randomUUID(),
    workload: { ...w },
    currentModel: snap(r.currentModel),
    recommendedModel: snap(first.model),
    usage: r.usage,
    currentCost: r.currentCost,
    optimizedCost,
    savings: r.savings,
    strategies: r.strategies.map(strategy),
    alternatives: r.alternatives.map((a, index) => ({
      rank: index + 1,
      model: snap(a.model),
      compatible: true,
      taskType: w.taskType,
      requiredQualityTier: w.qualityTier,
      supportedQualityTiers: (["low", "medium", "high"] as const).slice(
        0,
        ["low", "medium", "high"].indexOf(a.qualityTier) + 1,
      ),
      estimatedMonthlyCost: a.monthlyCost,
      estimatedAnnualCost: a.monthlyCost * 12,
      monthlySavings: a.monthlySavings,
      annualSavings: a.monthlySavings * 12,
      savingsPercentage: pct(a.monthlySavings, r.currentCost.total),
      supportsPromptCaching: a.model.pricing.cachedInputPerMillion !== null,
      supportsBatchProcessing:
        a.model.pricing.batchInputPerMillion !== null &&
        a.model.pricing.batchOutputPerMillion !== null,
      recommendationReason: a.rationale,
      tradeOffs: [a.tradeOff],
    })),
    caching: {
      supported: cachePrice !== null,
      applied: cache.status === "applied",
      repeatedPrefixPercentage: w.repeatedPrefixPercentage,
      cacheHitRatePercentage: DEFAULT_ASSUMPTIONS.cacheHitRatePercentage,
      eligibleInputTokens: Math.max(
        cached,
        Math.floor(
          (r.usage.monthlyInputTokens * w.repeatedPrefixPercentage) / 100,
        ),
      ),
      cachedInputTokens: cached,
      uncachedInputTokens: r.usage.monthlyInputTokens - cached,
      standardInputPrice: cacheLane.model.pricing.inputPerMillion,
      cachedInputPrice: cachePrice,
      monthlySavings: cache.monthlySavings,
      explanation:
        cache.reason +
        " Cache write and storage fees are included in the optimized input-cost component; rates for cached tokens are effective rates when lanes differ.",
    },
    batch: {
      supported: batchInPrice !== null && batchOutPrice !== null,
      applied: batch.status === "applied",
      batchEligiblePercentage: w.batchEligiblePercentage,
      eligibleRequests: Math.max(
        batchRequests,
        Math.floor((w.monthlyRequests * w.batchEligiblePercentage) / 100),
      ),
      processedBatchRequests: batchRequests,
      standardRequests: w.monthlyRequests - batchRequests,
      batchInputTokens: batchInput,
      batchOutputTokens: batchOutput,
      batchInputPrice: batchInPrice,
      batchOutputPrice: batchOutPrice,
      monthlySavings: batch.monthlySavings,
      explanation: batch.reason,
    },
    routing: {
      applied: routing.status === "applied",
      destinations:
        routing.status === "applied"
          ? lanes.map((l) => ({
              model: snap(l.model),
              requestPercentage: pct(l.requests, w.monthlyRequests),
              monthlyRequests: l.requests,
              monthlyInputTokens: l.requests * w.inputTokens,
              monthlyOutputTokens: l.requests * w.outputTokens,
              monthlyCost: l.total,
            }))
          : [],
      monthlySavings: routing.monthlySavings,
      routingAssumption:
        "Modeled easy-traffic split; validate with real workload.",
      limitations: ["Lane costs include selected downstream optimizations."],
    },
    committedCapacity: {
      applied: commit.status === "applied",
      hypothetical: true,
      discountPercentage: 20,
      eligibleMonthlyCost: eligibleCost,
      discountAmount: discount,
      finalMonthlyCost: eligibleCost - discount,
      explanation:
        commit.reason + " Final eligible cost excludes cache storage fees.",
    },
    recommendations: r.strategies
      .filter((s) => s.status === "applied")
      .map((s) => s.reason),
    warnings: [
      ...r.warnings,
      "Optimized input cost includes cache write and storage fees, when applicable.",
    ],
  };
}
export function mapReport(
  request: OptimizationRequest,
  result: OptimizationSummary,
  id = randomUUID(),
  now = new Date(),
): OptimizationReport {
  if (result.workloads.length !== request.workloads.length)
    throw new Error("Workload count mismatch");
  const workloads = result.workloads.map((r, i) =>
    mapWorkload(request.workloads[i]!, r),
  );
  const order = result.workloads[0]!.strategies.map((s) => s.strategy);
  const strategySavings = order.map((key) => {
    const rows = workloads.map(
      (w) => w.strategies.find((s) => s.strategy === key)!,
    );
    const before = sum(rows.map((x) => x.costBefore)),
      after = sum(rows.map((x) => x.costAfter));
    const monthlySavings = sum(rows.map((x) => x.monthlySavings)),
      affectedWorkloads = sum(rows.map((x) => x.affectedWorkloads));
    return {
      strategy: key,
      enabled: rows[0]!.enabled,
      applied: affectedWorkloads > 0,
      costBefore: before,
      costAfter: after,
      monthlySavings,
      annualSavings: monthlySavings * 12,
      savingsPercentage: pct(monthlySavings, before),
      affectedWorkloads,
      explanation:
        affectedWorkloads > 0
          ? "Estimated incremental savings across affected workloads."
          : "No incremental savings in the selected plan.",
      limitations: [],
    };
  });
  const allModels = workloads.flatMap((w) => [
    w.currentModel,
    w.recommendedModel,
    ...w.alternatives.map((a) => a.model),
    ...w.routing.destinations.map((d) => d.model),
  ]);
  const sources = new Map<string, PricingSource>();
  for (const m of allModels) {
    const key = m.provider + ":" + m.pricingSourceUrl + ":" + m.verifiedAt;
    const existing = sources.get(key);
    if (existing) {
      if (!existing.modelIds.includes(m.id)) existing.modelIds.push(m.id);
    } else
      sources.set(key, {
        provider: m.provider,
        providerName: PROVIDER_NAMES[m.provider],
        url: m.pricingSourceUrl,
        verifiedAt: m.verifiedAt,
        modelIds: [m.id],
      });
  }
  const message = getResultMessaging(result.savings);
  return {
    id,
    version: 1,
    currency: "USD",
    visibility: "private",
    createdAt: now.toISOString(),
    settings: { ...request.settings },
    summary: result.savings,
    workloads,
    strategySavings,
    metrics: {
      totalWorkloads: workloads.length,
      totalProviders: new Set(workloads.map((w) => w.currentModel.provider))
        .size,
      totalModels: new Set(workloads.map((w) => w.currentModel.id)).size,
      monthlyRequests: sum(workloads.map((w) => w.usage.monthlyRequests)),
      monthlyInputTokens: sum(workloads.map((w) => w.usage.monthlyInputTokens)),
      monthlyOutputTokens: sum(
        workloads.map((w) => w.usage.monthlyOutputTokens),
      ),
      monthlyTotalTokens: sum(workloads.map((w) => w.usage.monthlyTotalTokens)),
      cachedInputTokens: sum(workloads.map((w) => w.caching.cachedInputTokens)),
      batchProcessedRequests: sum(
        workloads.map((w) => w.batch.processedBatchRequests),
      ),
      enabledStrategies: Object.values(request.settings).filter(Boolean).length,
      appliedStrategies: strategySavings.filter((s) => s.applied).length,
    },
    recommendations: strategySavings
      .filter((s) => s.applied)
      .map((s) => ({
        id: randomUUID(),
        strategy: s.strategy,
        title: s.strategy
          .split("-")
          .map((t) => t[0]!.toUpperCase() + t.slice(1))
          .join(" "),
        description: s.explanation,
        priority: "medium",
        status: "recommended",
        estimatedMonthlySavings: s.monthlySavings,
        estimatedAnnualSavings: s.annualSavings,
        affectedWorkloadIds: workloads
          .filter((w) =>
            w.strategies.some((x) => x.strategy === s.strategy && x.applied),
          )
          .map((w) => w.id),
        implementationSteps: [
          "Review the modeled workload changes and test quality before deploying.",
        ],
        benefits: ["Reduce modeled token spend."],
        limitations: ["Savings are estimates based on snapshot pricing."],
        sourceUrls: [...new Set(allModels.map((m) => m.pricingSourceUrl))],
      })),
    assumptions: {
      committedCapacityDiscountPercentage: 20,
      routingPercentage: DEFAULT_ASSUMPTIONS.routingPercentage,
      cacheHitRatePercentage: DEFAULT_ASSUMPTIONS.cacheHitRatePercentage,
      annualProjectionMonths: 12,
      pricingCatalogVersion: result.catalogVersion,
      pricingVerifiedAt: new Date(PRICING_VERIFIED_AT).toISOString(),
      calculationEngineVersion: result.engineVersion,
      assumptions: [...result.assumptions],
    },
    pricingSources: [...sources.values()],
    warnings: result.warnings
      .slice(0, 100)
      .map((message) => ({
        code: "PROVIDER_LIMITATION",
        severity: "warning",
        message,
      })),
    messaging: {
      ...message,
      showMeterlinePromotion: result.showMeterlinePromotion,
      showPricingUpdates:
        result.showPricingUpdates ||
        message.outcome === "already-efficient" ||
        result.savings.currentMonthlyCost < 50,
      showLeadCapture: isLocalEmailEnabled(),
    },
  };
}
