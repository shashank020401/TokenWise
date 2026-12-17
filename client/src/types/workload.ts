/* ====================================================== */
/* SUPPORTED AI PROVIDERS                                 */
/* ====================================================== */

export const PROVIDERS = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
] as const;

export type Provider = (typeof PROVIDERS)[number];

/* ====================================================== */
/* TASK TYPES                                             */
/* ====================================================== */

export const TASK_TYPES = [
  "chat",
  "classification-extraction",
  "summarization",
  "code",
  "rag",
  "agentic",
] as const;

export type TaskType = (typeof TASK_TYPES)[number];

/* ====================================================== */
/* MODEL TIERS                                            */
/* ====================================================== */

export const MODEL_TIERS = [
  "flagship",
  "mid",
  "smallest",
] as const;

export type ModelTier = (typeof MODEL_TIERS)[number];

/* ====================================================== */
/* QUALITY REQUIREMENTS                                   */
/* ====================================================== */

export const QUALITY_TIERS = [
  "high",
  "medium",
  "low",
] as const;

export type QualityTier = (typeof QUALITY_TIERS)[number];

/* ====================================================== */
/* INPUT MODE                                             */
/* ====================================================== */

export type InputMode = "ai" | "manual";

/* ====================================================== */
/* OPTIMIZATION STRATEGIES                                */
/* ====================================================== */

export const OPTIMIZATION_STRATEGIES = [
  "model-selection",
  "prompt-caching",
  "batch-processing",
  "smart-routing",
  "committed-capacity",
] as const;

export type OptimizationStrategy =
  (typeof OPTIMIZATION_STRATEGIES)[number];

/* ====================================================== */
/* WORKLOAD INPUT                                         */
/* ====================================================== */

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

/* ====================================================== */
/* AI INFERRED FIELDS                                     */
/* ====================================================== */

export const WORKLOAD_FIELDS = [
  "name",
  "provider",
  "modelId",
  "taskType",
  "qualityTier",
  "monthlyRequests",
  "inputTokens",
  "outputTokens",
  "repeatedPrefixPercentage",
  "batchEligiblePercentage",
] as const satisfies readonly (keyof WorkloadInput)[];

export type WorkloadField =
  (typeof WORKLOAD_FIELDS)[number];

export interface AIInference {
  field: WorkloadField;

  reason: string;
}

/* ====================================================== */
/* SAVED WORKLOAD                                         */
/* ====================================================== */

export interface Workload extends WorkloadInput {
  id: string;

  source: InputMode;

  inferredFields: AIInference[];

  createdAt: string;

  updatedAt: string;
}

/* ====================================================== */
/* AI INTAKE RESPONSE                                     */
/* ====================================================== */

export interface AIIntakeResult {
  workload: Partial<WorkloadInput>;

  inferredFields: AIInference[];

  missingFields: WorkloadField[];

  warnings: string[];
}

/* ====================================================== */
/* OPTIMIZATION SETTINGS                                  */
/* ====================================================== */

export interface OptimizationSettings {
  modelSelection: boolean;

  promptCaching: boolean;

  batchProcessing: boolean;

  smartRouting: boolean;

  committedCapacity: boolean;
}

/* ====================================================== */
/* OPTIMIZER CONFIGURATION                                */
/* ====================================================== */

export interface OptimizerConfiguration {
  version: 1;

  workloads: Workload[];

  settings: OptimizationSettings;

  updatedAt: string;
}

/* ====================================================== */
/* WORKLOAD METRICS                                       */
/* ====================================================== */

export interface WorkloadMetrics {
  totalWorkloads: number;

  monthlyRequests: number;

  monthlyInputTokens: number;

  monthlyOutputTokens: number;

  monthlyTotalTokens: number;
}

/* ====================================================== */
/* MODEL PRICING                                          */
/* ====================================================== */

export interface ModelPricing {
  currency: "USD";

  inputPerMillion: number;

  outputPerMillion: number;

  cachedInputPerMillion: number | null;

  batchInputPerMillion: number | null;

  batchOutputPerMillion: number | null;
}

/* ====================================================== */
/* MODEL CATALOG                                          */
/* ====================================================== */

export interface ModelCatalogEntry {
  id: string;

  provider: Provider;

  name: string;

  tier: ModelTier;

  pricing: ModelPricing;

  supportedTasks: TaskType[];

  supportedQualityTiers: QualityTier[];

  supportsPromptCaching: boolean;

  supportsBatchProcessing: boolean;

  pricingSourceUrl: string;

  qualitySourceUrl: string;

  verifiedAt: string;
}

/* ====================================================== */
/* ANALYSIS REQUEST                                       */
/* ====================================================== */

export interface OptimizationRequest {
  workloads: WorkloadInput[];

  settings: OptimizationSettings;
}