import type { ModelDefinition } from "../../types/model.js";
import type { WorkloadInput } from "../../types/workload.js";
import type { OptimizationAssumptions, TrafficLane } from "../../types/optimization.js";
import type { RankedCandidate } from "../alternativeRanker.js";
import { getReplacementCandidates } from "./modelSelection.js";

export function getRoutingScenarios(
  workload: WorkloadInput,
  current: ModelDefinition,
  candidates: readonly RankedCandidate[],
  assumptions: OptimizationAssumptions,
): readonly (readonly TrafficLane[])[] {
  const easyRequests = Math.floor(workload.monthlyRequests * (assumptions.routingPercentage / 100));
  if (easyRequests === 0 || easyRequests >= workload.monthlyRequests) return [];
  return getReplacementCandidates(candidates)
    .filter(({ definition }) => definition.tier === "smallest")
    .map(({ definition }) => [
      { model: current, requests: workload.monthlyRequests - easyRequests },
      { model: definition, requests: easyRequests },
    ]);
}
