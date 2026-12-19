import type { Provider } from "../constants/providers.js";

export const MODEL_TIERS = ["flagship", "mid", "smallest"] as const;
export type ModelTier = (typeof MODEL_TIERS)[number];

export const TASK_TYPES = [
  "chat", "classification-extraction", "summarization", "code", "rag", "agentic",
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export const QUALITY_TIERS = ["low", "medium", "high"] as const;
export type QualityTier = (typeof QUALITY_TIERS)[number];

/** Text API rates in USD per 1,000,000 tokens; null is unknown/unavailable, not free. */
export interface ModelPricing {
  readonly currency: "USD";
  readonly inputPerMillion: number;
  readonly outputPerMillion: number;
  readonly cachedInputPerMillion: number | null;
  readonly batchInputPerMillion: number | null;
  readonly batchOutputPerMillion: number | null;
}

/** Rates for newly written cache tokens, replacing regular input charges. */
export interface CacheWriteRate {
  readonly retentionMinutes: number;
  readonly perMillion: number;
}

/** A complete replacement price schedule for a request over the specified threshold. */
export interface PricingSchedule {
  readonly pricing: ModelPricing;
  readonly cacheWriteRates: readonly CacheWriteRate[];
}

export interface LongContextPricing extends PricingSchedule {
  readonly thresholdInputTokens: number;
}

export interface ModelSnapshot {
  readonly id: string;
  readonly name: string;
  readonly provider: Provider;
  readonly tier: ModelTier;
  readonly pricing: ModelPricing;
  readonly pricingSourceUrl: string;
  readonly qualitySourceUrl: string;
  readonly verifiedAt: string;
}

export interface TaskAssessment {
  /** Project judgement of workload fit, NOT a measured accuracy score. */
  readonly tier: QualityTier;
  readonly rationale: string;
  readonly sourceUrl: string;
}

export interface ModelDefinition extends ModelSnapshot {
  readonly qualityByTask: Readonly<Record<TaskType, TaskAssessment>>;
  readonly pricingPolicy: {
    readonly basis: "standard" | "peak";
    readonly cacheKind: "implicit" | "write-priced" | "storage-priced" | "unverified";
    readonly cacheWriteRates: readonly CacheWriteRate[];
    readonly cacheStoragePerMillionPerHour: number | null;
    readonly longContext: LongContextPricing | null;
    readonly batchSourceUrl: string | null;
    readonly notes: readonly string[];
  };
}
