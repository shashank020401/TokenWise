export const ENGINE_VERSION = "1.0.0";

export const TOKENS_PER_MILLION = 1_000_000;

export const ANNUAL_PROJECTION_MONTHS = 12;

export const COMMITTED_CAPACITY_DISCOUNT_PERCENTAGE = 20;

export const METERLINE_PROMOTION_THRESHOLD_USD = 1000;

export const LOW_SPEND_THRESHOLD_USD = 50;

export const MAX_WORKLOADS = 20;

export const DEFAULT_ROUTING_PERCENTAGE = 30;

export const DEFAULT_CACHE_HIT_RATE_PERCENTAGE = 80;

export const OPTIMIZATION_STRATEGIES = [
  "model-selection",
  "prompt-caching",
  "batch-processing",
  "smart-routing",
  "committed-capacity",
] as const;

export type OptimizationStrategy =
  (typeof OPTIMIZATION_STRATEGIES)[number];

export const QUALITY_RANK = {
  low: 1,
  medium: 2,
  high: 3,
} as const;

export const DEFAULT_OPTIMIZATION_SETTINGS = {
  modelSelection: true,
  promptCaching: true,
  batchProcessing: true,
  smartRouting: true,
  committedCapacity: false,
} as const;