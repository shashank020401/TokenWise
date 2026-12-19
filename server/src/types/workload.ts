import type { Provider } from "../constants/providers.js";

import type {
  TaskType,
  QualityTier,
} from "./model.js";

export interface WorkloadInput {
  name: string;
  provider: Provider;
  modelId: string;
  taskType: TaskType;
  qualityTier: QualityTier;

  monthlyRequests: number;
  inputTokens: number;
  outputTokens: number;

  repeatedPrefixPercentage: number;
  batchEligiblePercentage: number;
}

export interface OptimizationSettings {
  modelSelection: boolean;
  promptCaching: boolean;
  batchProcessing: boolean;
  smartRouting: boolean;
  committedCapacity: boolean;
}

export interface OptimizationRequest {
  workloads: WorkloadInput[];
  settings: OptimizationSettings;
}

export interface TokenUsage {
  monthlyRequests: number;
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  monthlyTotalTokens: number;
}

export interface CostBreakdown {
  currency: "USD";

  inputCost: number;
  outputCost: number;

  cachedInputCost: number;
  batchInputCost: number;
  batchOutputCost: number;

  subtotal: number;
  committedCapacityDiscount: number;
  total: number;
}

export interface SavingsMetrics {
  currency: "USD";

  currentMonthlyCost: number;
  optimizedMonthlyCost: number;

  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;

  currentAnnualCost: number;
  optimizedAnnualCost: number;
}