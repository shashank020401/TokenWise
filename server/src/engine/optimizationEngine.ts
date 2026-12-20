import {
  MAX_WORKLOADS, METERLINE_PROMOTION_THRESHOLD_USD,
  LOW_SPEND_THRESHOLD_USD, OPTIMIZATION_STRATEGIES,
} from "../constants/optimization.js";
import { QUALITY_TIERS, TASK_TYPES } from "../types/model.js";
import {
  CATALOG_VERSION, CATALOG_WARNINGS, getModelById,
  getPricingForRequest, toModelSnapshot,
} from "../data/modelCatalog.js";
import type { ModelDefinition } from "../types/model.js";
import type { WorkloadInput, OptimizationRequest, OptimizationSettings } from "../types/workload.js";
import type {
  LaneCost, OptimizationAssumptions, OptimizationSummary, TrafficLane, WorkloadOptimization,
} from "../types/optimization.js";
import { calculateCurrentCost, roundCurrency } from "./costCalculator.js";
import { calculateTokenUsage, validatePercentage } from "./tokenCalculator.js";
import { aggregateSavings, calculateSavings } from "./savingsCalculator.js";
import { rankModelAlternatives } from "./alternativeRanker.js";
import { checkCompatibility } from "./compatibilityChecker.js";
import { calculateLane } from "./laneCalculator.js";
import { getReplacementCandidates } from "./strategies/modelSelection.js";
import { getRoutingScenarios } from "./strategies/smartRouting.js";
import { calculateCommittedCapacityDiscount } from "./strategies/committedCapacity.js";
import { describeStrategy } from "./recommendationEngine.js";
import { describeAssumptions, resolveAssumptions } from "./assumptions.js";

export const OPTIMIZATION_ENGINE_VERSION = "1.1.0";

type Scenario = {
  route: WorkloadOptimization["route"];
  lanes: readonly TrafficLane[];
};

type Plan = {
  scenario: Scenario;
  standardCost: number;
  batchCost: number;
  preDiscountCost: number;
  finalCost: number;
  finalLanes: readonly LaneCost[];
};

function sumCosts(lanes: readonly LaneCost[]): number {
  return roundCurrency(lanes.reduce((sum, l) => sum + l.total, 0));
}

function validateSettings(settings: OptimizationSettings): void {
  const fields = ["modelSelection", "promptCaching", "batchProcessing", "smartRouting", "committedCapacity"] as const;
  for (const key of fields) {
    if (typeof settings[key] !== "boolean") throw new TypeError("Invalid setting: " + key);
  }
}

// Same average token lengths are assumed across all models. This is a price
// scenario, not a simulation of changing tokenizers or model-generated outputs.
function evaluateScenario(
  workload: WorkloadInput,
  scenario: Scenario,
  baseline: number,
  settings: OptimizationSettings,
  assumptions: OptimizationAssumptions,
): Plan | undefined {
  const estimate = (batch: boolean, cache: boolean) =>
    scenario.lanes.map((lane) => calculateLane(workload, lane, assumptions, batch, cache));
  const standardCost = sumCosts(estimate(false, false));
  // Do not report a model switch / routing improvement when standard cost is not lower.
  if (scenario.route !== "keep" && standardCost >= baseline) return undefined;

  let best: Plan | undefined;
  // Evaluate both with and without batching/caching. A cache-only plan can
  // outperform a batch + cache plan, so batching is not forced.
  for (const useBatch of settings.batchProcessing ? [false, true] : [false]) {
    const batchCost = sumCosts(estimate(useBatch, false));
    if (batchCost > standardCost) continue;
    for (const useCache of settings.promptCaching ? [false, true] : [false]) {
      const lanes = estimate(useBatch, useCache);
      const preDiscountCost = sumCosts(lanes);
      if (preDiscountCost > batchCost) continue;
      const finalLanes = lanes.map((l) => {
        const discount = calculateCommittedCapacityDiscount(
          l.subtotal, l.cacheStorageCost, settings.committedCapacity,
        );
        return {
          ...l,
          committedCapacityDiscount: discount,
          total: roundCurrency(l.subtotal - discount),
        };
      });
      const finalCost = sumCosts(finalLanes);
      const plan = { scenario, standardCost, batchCost, preDiscountCost, finalCost, finalLanes };
      // Ties retain the earlier plan (fewer changes / no optional lever).
      if (!best || plan.finalCost < best.finalCost) best = plan;
    }
  }
  return best;
}

function getCurrent(workload: WorkloadInput): ModelDefinition {
  const model = getModelById(workload.modelId);
  if (!model || model.provider !== workload.provider) {
    throw new Error("Unknown model or provider mismatch: " + workload.modelId);
  }
  return model;
}

export function optimizeWorkload(
  workload: WorkloadInput,
  settings: OptimizationSettings,
  overrides: Partial<OptimizationAssumptions> = {},
): WorkloadOptimization {
  validateSettings(settings);
  const assumptions = resolveAssumptions(overrides);
  const usage = calculateTokenUsage(workload);
  validatePercentage(workload.repeatedPrefixPercentage, "Repeated prefix");
  validatePercentage(workload.batchEligiblePercentage, "Batch-eligible traffic");
  if (!TASK_TYPES.includes(workload.taskType) || !QUALITY_TIERS.includes(workload.qualityTier)) {
    throw new RangeError("Unknown task or quality requirement.");
  }
  if (typeof workload.name !== "string" || !workload.name.trim()) {
    throw new TypeError("Workload name is required.");
  }

  const current = getCurrent(workload);
  const currentCost = calculateCurrentCost(workload);
  const ranked = rankModelAlternatives(workload, current, currentCost.total, assumptions);

  const scenarios: Scenario[] = [{
    route: "keep",
    lanes: [{ model: current, requests: workload.monthlyRequests }],
  }];
  if (settings.modelSelection) {
    for (const entry of getReplacementCandidates(ranked)) {
      scenarios.push({
        route: "replace",
        lanes: [{ model: entry.definition, requests: workload.monthlyRequests }],
      });
    }
  }
  if (settings.smartRouting) {
    for (const lanes of getRoutingScenarios(workload, current, ranked, assumptions)) {
      scenarios.push({ route: "route", lanes });
    }
  }

  let best: Plan | undefined;
  for (const scenario of scenarios) {
    const plan = evaluateScenario(workload, scenario, currentCost.total, settings, assumptions);
    if (plan && (!best || plan.finalCost < best.finalCost)) best = plan;
  }
  if (!best) throw new Error("No valid cost plan found.");

  const replaced = best.scenario.route === "replace";
  const routed = best.scenario.route === "route";
  const afterReplacement = replaced ? best.standardCost : currentCost.total;
  const afterRouting = routed ? best.standardCost : afterReplacement;
  const strategies = [
    describeStrategy("model-selection", settings.modelSelection, currentCost.total, afterReplacement,
      `Replace with ${best.scenario.lanes[0]?.model.name ?? "a compatible model"}; validate quality before migrating.`,
      "Keeping or routing the current model is equal or cheaper after the selected levers."),
    describeStrategy("smart-routing", settings.smartRouting, afterReplacement, afterRouting,
      `Send ${best.scenario.lanes[1]?.requests ?? 0} modeled easy requests to ${best.scenario.lanes[1]?.model.name ?? "a smaller model"}; leave the rest on the current model.`,
      "No better compatible split was found; routing and full replacement are mutually exclusive."),
    describeStrategy("batch-processing", settings.batchProcessing, afterRouting, best.batchCost,
      `Batch ${best.finalLanes.reduce((sum, l) => sum + l.batchRequests, 0)} deferrable requests at catalog batch rates; confirm the delivery window.`,
      "No verified beneficial batch allocation in the selected plan."),
    describeStrategy("prompt-caching", settings.promptCaching, best.batchCost, best.preDiscountCost,
      `Model ${best.finalLanes.reduce((sum, l) => sum + l.cacheHitRequests, 0)} synchronous prefix-cache hits; applicable write and storage fees included.`,
      "Cache rates, prefix length, hit assumptions, or fees did not yield additional savings in the selected plan."),
    describeStrategy("committed-capacity", settings.committedCapacity, best.preDiscountCost, best.finalCost,
      "Hypothetical Meterline discount: 20% of remaining token charges, excluding storage.",
      "No remaining eligible token charges."),
  ];
  const savings = calculateSavings(currentCost.total, best.finalCost);
  const attributed = roundCurrency(strategies.reduce((sum, s) => sum + s.monthlySavings, 0));
  if (Math.abs(attributed - savings.monthlySavings) > 0.000001) {
    throw new Error("Lever contributions do not reconcile with total savings.");
  }

  const warnings: string[] = [];
  if (workload.inputTokens + workload.outputTokens > assumptions.candidateContextBudgetTokens) {
    warnings.push("Replacement/routing withheld: average token length exceeds the project screening budget. Confirm provider context limits before serving this workload.");
  } else if (!checkCompatibility(workload, current, assumptions).compatible) {
    warnings.push("Current model does not pass the requested quality screen. Baseline is retained for comparison; evaluate quality or an appropriate replacement.");
  }
  if (ranked.length < 3) warnings.push("Fewer than three alternatives pass the selected quality/context screen.");
  if (current.pricingPolicy.longContext !== null) {
    warnings.push("Variable prompt lengths can cross pricing thresholds; the estimate uses the supplied average per-request input.");
  }

  return {
    name: workload.name, currentModel: toModelSnapshot(current, getPricingForRequest(current, workload.inputTokens)),
    currentCost, optimizedCost: best.finalCost, usage, route: best.scenario.route,
    lanes: best.finalLanes, strategies, alternatives: ranked.slice(0, 3).map((entry) => entry.alternative),
    savings, warnings,
  };
}

export function optimizeWorkloads(
  request: OptimizationRequest,
  overrides: Partial<OptimizationAssumptions> = {},
): OptimizationSummary {
  validateSettings(request.settings);
  if (!Array.isArray(request.workloads) || request.workloads.length < 1 || request.workloads.length > MAX_WORKLOADS) {
    throw new RangeError(`Provide 1–${MAX_WORKLOADS} workloads.`);
  }
  const assumptions = resolveAssumptions(overrides);
  const workloads = request.workloads.map((line) => optimizeWorkload(line, request.settings, assumptions));
  const savings = aggregateSavings(workloads.map((line) => line.savings));
  const contributions = Object.fromEntries(OPTIMIZATION_STRATEGIES.map((strategy) => [
    strategy, roundCurrency(workloads.reduce((sum, line) => sum +
      (line.strategies.find((s) => s.strategy === strategy)?.monthlySavings ?? 0), 0)),
  ])) as Record<(typeof OPTIMIZATION_STRATEGIES)[number], number>;
  const attributed = roundCurrency(Object.values(contributions).reduce((sum, usd) => sum + usd, 0));
  if (Math.abs(attributed - savings.monthlySavings) > 0.000001) {
    throw new Error("Aggregate lever contributions do not reconcile.");
  }
  return {
    catalogVersion: CATALOG_VERSION, engineVersion: OPTIMIZATION_ENGINE_VERSION,
    workloads, savings, contributions,
    assumptions: describeAssumptions(assumptions),
    warnings: [...CATALOG_WARNINGS, ...workloads.flatMap((line) => line.warnings.map((w) => line.name + ": " + w))],
    showMeterlinePromotion: savings.monthlySavings > METERLINE_PROMOTION_THRESHOLD_USD,
    showPricingUpdates: savings.monthlySavings < LOW_SPEND_THRESHOLD_USD,
  };
}
