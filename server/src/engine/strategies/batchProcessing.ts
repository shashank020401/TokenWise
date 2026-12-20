import type { ModelPricing } from "../../types/model.js";
import { calculateBatchEligibleRequests } from "../tokenCalculator.js";

export function getBatchRequests(
  requests: number,
  eligiblePercentage: number,
  pricing: ModelPricing,
  enabled: boolean,
): number {
  if (!enabled || pricing.batchInputPerMillion === null || pricing.batchOutputPerMillion === null) {
    return 0;
  }
  return calculateBatchEligibleRequests(requests, eligiblePercentage);
}
