import { MODEL_CATALOG, getPricingForRequest, toModelSnapshot } from "../data/modelCatalog.js";
import type { ModelDefinition } from "../types/model.js";
import type { WorkloadInput } from "../types/workload.js";
import type { ModelAlternative, OptimizationAssumptions } from "../types/optimization.js";
import { calculateModelCost, roundCurrency } from "./costCalculator.js";
import { checkCompatibility } from "./compatibilityChecker.js";

export interface RankedCandidate {
  readonly definition: ModelDefinition;
  readonly alternative: ModelAlternative;
}

export function rankModelAlternatives(
  workload: WorkloadInput,
  current: ModelDefinition,
  currentCost: number,
  assumptions: OptimizationAssumptions,
): readonly RankedCandidate[] {
  const list: RankedCandidate[] = [];
  for (const model of MODEL_CATALOG) {
    if (model.id === current.id) continue;
    const check = checkCompatibility(workload, model, assumptions);
    if (!check.compatible) continue;
    const monthlyCost = calculateModelCost(workload, model).total;
    list.push({
      definition: model,
      alternative: {
        model: toModelSnapshot(model, getPricingForRequest(model, workload.inputTokens)),
        monthlyCost,
        monthlySavings: roundCurrency(currentCost - monthlyCost),
        qualityTier: model.qualityByTask[workload.taskType].tier,
        rationale: check.reason,
        tradeOff: model.provider === current.provider
          ? "Same provider; test output quality, latency and exact context limits."
          : "Provider switch; evaluate integration, tokenization, privacy and workload quality.",
      },
    });
  }
  return list.sort((a, b) => a.alternative.monthlyCost - b.alternative.monthlyCost ||
    a.definition.id.localeCompare(b.definition.id));
}
