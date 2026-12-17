import type {
  ModelCatalogEntry,
  Provider,
  ModelTier,
  TaskType,
  QualityTier,
} from "../types/workload";

/* ====================================================== */
/* CATALOG CONFIGURATION                                  */
/* ====================================================== */

export const CATALOG_VERSION = "1.0.0";

export const CATALOG_VERIFIED_AT =
  "2026-12-16T00:00:00.000Z";

export const PRICING_SOURCES: Record<Provider, string> = {
  openai:
    "https://developers.openai.com/api/docs/pricing",

  anthropic:
    "https://claude.com/platform/api",

  google:
    "https://ai.google.dev/gemini-api/docs/pricing",

  mistral:
    "https://docs.mistral.ai/inference/pricing",

  deepseek:
    "https://api-docs.deepseek.com/quick_start/pricing/",

  groq:
    "https://groq.com/pricing/",
};

/* ====================================================== */
/* TASK CLASSIFICATIONS                                   */
/* ====================================================== */

const ALL_TASKS: TaskType[] = [
  "chat",
  "classification-extraction",
  "summarization",
  "code",
  "rag",
  "agentic",
];

const EFFICIENT_TASKS: TaskType[] = [
  "chat",
  "classification-extraction",
  "summarization",
];

const ALL_QUALITY_TIERS: QualityTier[] = [
  "high",
  "medium",
  "low",
];

const BALANCED_QUALITY_TIERS: QualityTier[] = [
  "medium",
  "low",
];

const EFFICIENT_QUALITY_TIERS: QualityTier[] = [
  "low",
];

/* ====================================================== */
/* MODEL FACTORY                                          */
/* ====================================================== */

interface CreateModelOptions {
  id: string;
  name: string;
  provider: Provider;
  tier: ModelTier;

  input: number;
  output: number;

  cachedInput?: number;
  batchInput?: number;
  batchOutput?: number;

  supportedTasks: TaskType[];
  supportedQualityTiers: QualityTier[];

  qualitySourceUrl: string;
}

const createModel = (
  options: CreateModelOptions
): ModelCatalogEntry => ({
  id: options.id,

  name: options.name,

  provider: options.provider,

  tier: options.tier,

  pricing: {
    currency: "USD",

    inputPerMillion: options.input,

    outputPerMillion: options.output,

    cachedInputPerMillion:
      options.cachedInput ?? null,

    batchInputPerMillion:
      options.batchInput ?? null,

    batchOutputPerMillion:
      options.batchOutput ?? null,
  },

  supportedTasks: [...options.supportedTasks],

  supportedQualityTiers: [
    ...options.supportedQualityTiers,
  ],

  supportsPromptCaching:
    options.cachedInput !== undefined,

  supportsBatchProcessing:
    options.batchInput !== undefined &&
    options.batchOutput !== undefined,

  pricingSourceUrl:
    PRICING_SOURCES[options.provider],

  qualitySourceUrl:
    options.qualitySourceUrl,

  verifiedAt: CATALOG_VERIFIED_AT,
});

/* ====================================================== */
/* OPENAI MODELS                                          */
/* Standard pricing per million tokens                    */
/* ====================================================== */

export const OPENAI_MODELS: ModelCatalogEntry[] = [
  createModel({
    id: "gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    provider: "openai",
    tier: "flagship",

    input: 8.0,
    output: 40.0,
    cachedInput: 0.4,

    supportedTasks: ALL_TASKS,
    supportedQualityTiers: ALL_QUALITY_TIERS,

    qualitySourceUrl:
      "https://developers.openai.com/api/docs/models",
  }),

  createModel({
    id: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    provider: "openai",
    tier: "mid",

    input: 2.0,
    output: 10.0,
    cachedInput: 0.1,

    supportedTasks: ALL_TASKS,
    supportedQualityTiers:
      BALANCED_QUALITY_TIERS,

    qualitySourceUrl:
      "https://developers.openai.com/api/docs/models",
  }),

  createModel({
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "openai",
    tier: "smallest",

    input: 0.1,
    output: 0.5,
    cachedInput: 0.01,

    supportedTasks: EFFICIENT_TASKS,
    supportedQualityTiers:
      EFFICIENT_QUALITY_TIERS,

    qualitySourceUrl:
      "https://developers.openai.com/api/docs/models",
  }),
];

/* ====================================================== */
/* ANTHROPIC MODELS                                       */
/* Full pricing verification pending                      */
/* ====================================================== */

export const ANTHROPIC_MODELS: ModelCatalogEntry[] = [];

/* ====================================================== */
/* GOOGLE GEMINI MODELS                                   */
/* Full pricing verification pending                      */
/* ====================================================== */

export const GOOGLE_MODELS: ModelCatalogEntry[] = [];

/* ====================================================== */
/* MISTRAL MODELS                                         */
/* Exact API identifiers and capability checks pending    */
/* ====================================================== */

export const MISTRAL_MODELS: ModelCatalogEntry[] = [];

/* ====================================================== */
/* DEEPSEEK MODELS                                        */
/* Conservative peak pricing                              */
/* ====================================================== */

export const DEEPSEEK_MODELS: ModelCatalogEntry[] = [
  createModel({
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "deepseek",
    tier: "flagship",

    input: 1.32,
    output: 3.96,
    cachedInput: 0.044,

    supportedTasks: ALL_TASKS,
    supportedQualityTiers: ALL_QUALITY_TIERS,

    qualitySourceUrl:
      "https://api-docs.deepseek.com/quick_start/pricing/",
  }),

  createModel({
    id: "deepseek-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "deepseek",
    tier: "smallest",

    input: 0.3,
    output: 1.2,
    cachedInput: 0.006,

    supportedTasks: ALL_TASKS,
    supportedQualityTiers:
      BALANCED_QUALITY_TIERS,

    qualitySourceUrl:
      "https://api-docs.deepseek.com/quick_start/pricing/",
  }),
];

/* ====================================================== */
/* GROQ HOSTED OPEN-WEIGHT MODELS                          */
/* Full pricing verification pending                      */
/* ====================================================== */

export const GROQ_MODELS: ModelCatalogEntry[] = [];

/* ====================================================== */
/* MASTER MODEL CATALOG                                   */
/* ====================================================== */

export const MODEL_CATALOG: ModelCatalogEntry[] = [
  ...OPENAI_MODELS,
  ...ANTHROPIC_MODELS,
  ...GOOGLE_MODELS,
  ...MISTRAL_MODELS,
  ...DEEPSEEK_MODELS,
  ...GROQ_MODELS,
];

/* ====================================================== */
/* GET MODELS BY PROVIDER                                 */
/* ====================================================== */

export const getModelsByProvider = (
  provider: Provider
): ModelCatalogEntry[] =>
  MODEL_CATALOG.filter(
    (model) => model.provider === provider
  );

/* ====================================================== */
/* GET MODEL BY ID                                        */
/* ====================================================== */

export const getModelById = (
  provider: Provider,
  modelId: string
): ModelCatalogEntry | undefined =>
  MODEL_CATALOG.find(
    (model) =>
      model.provider === provider &&
      model.id === modelId
  );

/* ====================================================== */
/* GET MODELS BY TIER                                      */
/* ====================================================== */

export const getModelsByTier = (
  tier: ModelTier,
  provider?: Provider
): ModelCatalogEntry[] =>
  MODEL_CATALOG.filter(
    (model) =>
      model.tier === tier &&
      (!provider || model.provider === provider)
  );

/* ====================================================== */
/* GET COMPATIBLE MODELS                                  */
/* ====================================================== */

export const getCompatibleModels = (
  taskType: TaskType,
  qualityTier: QualityTier,
  provider?: Provider
): ModelCatalogEntry[] =>
  MODEL_CATALOG.filter(
    (model) =>
      model.supportedTasks.includes(taskType) &&
      model.supportedQualityTiers.includes(
        qualityTier
      ) &&
      (!provider || model.provider === provider)
  );

/* ====================================================== */
/* GET MODELS SUPPORTING CACHING                           */
/* ====================================================== */

export const getCachingModels = (
  provider?: Provider
): ModelCatalogEntry[] =>
  MODEL_CATALOG.filter(
    (model) =>
      model.supportsPromptCaching &&
      (!provider || model.provider === provider)
  );

/* ====================================================== */
/* GET MODELS SUPPORTING BATCH PROCESSING                  */
/* ====================================================== */

export const getBatchModels = (
  provider?: Provider
): ModelCatalogEntry[] =>
  MODEL_CATALOG.filter(
    (model) =>
      model.supportsBatchProcessing &&
      (!provider || model.provider === provider)
  );

/* ====================================================== */
/* SEARCH MODELS                                          */
/* ====================================================== */

export const searchModels = (
  query: string,
  provider?: Provider
): ModelCatalogEntry[] => {
  const normalizedQuery =
    query.trim().toLowerCase();

  return MODEL_CATALOG.filter((model) => {
    const matchesProvider =
      !provider || model.provider === provider;

    const matchesQuery =
      model.name.toLowerCase().includes(
        normalizedQuery
      ) ||
      model.id.toLowerCase().includes(
        normalizedQuery
      );

    return matchesProvider && matchesQuery;
  });
};

/* ====================================================== */
/* CATALOG STATISTICS                                     */
/* ====================================================== */

export const getCatalogStats = () => ({
  version: CATALOG_VERSION,

  verifiedAt: CATALOG_VERIFIED_AT,

  totalModels: MODEL_CATALOG.length,

  totalProviders: new Set(
    MODEL_CATALOG.map((model) => model.provider)
  ).size,

  flagshipModels:
    getModelsByTier("flagship").length,

  balancedModels:
    getModelsByTier("mid").length,

  efficientModels:
    getModelsByTier("smallest").length,

  cachingModels:
    getCachingModels().length,

  batchModels:
    getBatchModels().length,
});

/* ====================================================== */
/* EXPORT                                                 */
/* ====================================================== */

export default MODEL_CATALOG;