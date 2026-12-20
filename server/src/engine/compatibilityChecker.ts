import type { ModelDefinition } from "../types/model.js";
import type { WorkloadInput } from "../types/workload.js";
import type { OptimizationAssumptions } from "../types/optimization.js";
import { QUALITY_RANK } from "../constants/optimization.js";

export interface Compatibility {
  readonly compatible: boolean;
  readonly reason: string;
}

/** A documented suitability screen, not a quality benchmark or provider capability guarantee. */
export function checkCompatibility(
  workload: WorkloadInput,
  candidate: ModelDefinition,
  assumptions: OptimizationAssumptions,
): Compatibility {
  if (!assumptions.crossProviderAllowed && candidate.provider !== workload.provider) {
    return { compatible: false, reason: "Cross-provider migration is disabled." };
  }
  if (workload.inputTokens + workload.outputTokens > assumptions.candidateContextBudgetTokens) {
    return { compatible: false, reason: "Exceeds the project's conservative candidate context screening budget." };
  }
  const assessment = candidate.qualityByTask[workload.taskType];
  if (!assessment || QUALITY_RANK[assessment.tier] < QUALITY_RANK[workload.qualityTier]) {
    return { compatible: false, reason: "Task quality assessment is below the required tier." };
  }
  // The public form's high requirement means "must stay frontier".
  if (workload.qualityTier === "high" && candidate.tier !== "flagship") {
    return { compatible: false, reason: "The frontier requirement excludes non-flagship models." };
  }
  return { compatible: true, reason: assessment.rationale };
}
