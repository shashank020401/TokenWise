import type {
  OptimizationReport,
  ModelSnapshot,
  SavingsMetrics,
  CostBreakdown,
  StrategySavings,
  WorkloadResult,
  ModelAlternative,
  OptimizationRecommendation,
} from "../types/results";

import type {
  WorkloadInput,
  OptimizationStrategy,
} from "../types/workload";

/* ====================================================== */
/* DEMO CONFIGURATION                                     */
/* ====================================================== */

const DEMO_DATE = "2026-12-18T00:00:00.000Z";

const DEMO_REPORT_ID =
  "00000000-0000-4000-8000-000000000001";

const STRATEGIES: OptimizationStrategy[] = [
  "model-selection",
  "prompt-caching",
  "batch-processing",
  "smart-routing",
  "committed-capacity",
];

/* ====================================================== */
/* ILLUSTRATIVE MODELS                                    */
/* NOT VERIFIED PROVIDER PRICING                          */
/* ====================================================== */

const flagshipModel: ModelSnapshot = {
  id: "demo-flagship",
  name: "Demo Flagship",
  provider: "openai",
  tier: "flagship",

  pricing: {
    currency: "USD",
    inputPerMillion: 5,
    outputPerMillion: 15,
    cachedInputPerMillion: null,
    batchInputPerMillion: null,
    batchOutputPerMillion: null,
  },

  pricingSourceUrl: "https://openai.com/api/pricing/",
  qualitySourceUrl: "https://platform.openai.com/docs/models",
  verifiedAt: DEMO_DATE,
};

const balancedModel: ModelSnapshot = {
  id: "demo-balanced",
  name: "Demo Balanced",
  provider: "openai",
  tier: "mid",

  pricing: {
    currency: "USD",
    inputPerMillion: 2,
    outputPerMillion: 6,
    cachedInputPerMillion: null,
    batchInputPerMillion: null,
    batchOutputPerMillion: null,
  },

  pricingSourceUrl: "https://openai.com/api/pricing/",
  qualitySourceUrl: "https://platform.openai.com/docs/models",
  verifiedAt: DEMO_DATE,
};

const googleModel: ModelSnapshot = {
  ...balancedModel,

  id: "demo-google-balanced",
  name: "Demo Gemini Alternative",
  provider: "google",

  pricing: {
    ...balancedModel.pricing,
    inputPerMillion: 2.2,
    outputPerMillion: 6.6,
  },

  pricingSourceUrl:
    "https://ai.google.dev/gemini-api/docs/pricing",

  qualitySourceUrl:
    "https://ai.google.dev/gemini-api/docs/models",
};

const anthropicModel: ModelSnapshot = {
  ...balancedModel,

  id: "demo-anthropic-balanced",
  name: "Demo Claude Alternative",
  provider: "anthropic",

  pricing: {
    ...balancedModel.pricing,
    inputPerMillion: 2.5,
    outputPerMillion: 7.5,
  },

  pricingSourceUrl:
    "https://www.anthropic.com/pricing",

  qualitySourceUrl:
    "https://docs.anthropic.com/en/docs/about-claude/models",
};

/* ====================================================== */
/* FINANCIAL HELPERS                                      */
/* ====================================================== */

const createSavings = (
  current: number,
  optimized: number
): SavingsMetrics => {
  const monthlySavings = current - optimized;

  return {
    currency: "USD",

    currentMonthlyCost: current,
    optimizedMonthlyCost: optimized,

    monthlySavings,
    annualSavings: monthlySavings * 12,

    savingsPercentage:
      current > 0
        ? (monthlySavings / current) * 100
        : 0,

    currentAnnualCost: current * 12,
    optimizedAnnualCost: optimized * 12,
  };
};

const createCostBreakdown = (
  inputCost: number,
  outputCost: number
): CostBreakdown => ({
  currency: "USD",

  inputCost,
  outputCost,

  cachedInputCost: 0,
  batchInputCost: 0,
  batchOutputCost: 0,

  subtotal: inputCost + outputCost,

  committedCapacityDiscount: 0,

  total: inputCost + outputCost,
});

/* ====================================================== */
/* STRATEGY GENERATOR                                     */
/* ====================================================== */

const createStrategy = (
  strategy: OptimizationStrategy,
  current: number,
  optimized: number,
  affectedWorkloads: number
): StrategySavings => {
  const applied = strategy === "model-selection";

  const costBefore = applied ? current : optimized;
  const costAfter = optimized;

  const monthlySavings = costBefore - costAfter;

  return {
    strategy,

    enabled: strategy !== "committed-capacity",
    applied,

    costBefore,
    costAfter,

    monthlySavings,
    annualSavings: monthlySavings * 12,

    savingsPercentage:
      costBefore > 0
        ? (monthlySavings / costBefore) * 100
        : 0,

    affectedWorkloads: applied
      ? affectedWorkloads
      : 0,

    explanation: applied
      ? "Illustrative savings from selecting a lower-cost model."
      : "This strategy is not applied in the demonstration.",

    limitations: [
      "Demonstration only. Actual provider pricing and model quality must be verified.",
    ],
  };
};

/* ====================================================== */
/* MODEL ALTERNATIVE GENERATOR                            */
/* ====================================================== */

const createAlternative = (
  rank: number,
  model: ModelSnapshot,
  workload: WorkloadInput,
  currentCost: number
): ModelAlternative => {
  const estimatedMonthlyCost =
    (
      workload.monthlyRequests *
      (
        workload.inputTokens *
          model.pricing.inputPerMillion +
        workload.outputTokens *
          model.pricing.outputPerMillion
      )
    ) / 1_000_000;

  const savings = createSavings(
    currentCost,
    estimatedMonthlyCost
  );

  return {
    rank,
    model,

    compatible: true,

    taskType: workload.taskType,
    requiredQualityTier: workload.qualityTier,

    supportedQualityTiers: ["medium", "low"],

    estimatedMonthlyCost,
    estimatedAnnualCost: estimatedMonthlyCost * 12,

    monthlySavings: savings.monthlySavings,
    annualSavings: savings.annualSavings,
    savingsPercentage: savings.savingsPercentage,

    supportsPromptCaching: false,
    supportsBatchProcessing: false,

    recommendationReason:
      "Illustrative lower-cost alternative for this workload.",

    tradeOffs: [
      "Model compatibility is assumed for this UI demonstration.",
      "Production quality requires workload-specific evaluation.",
    ],
  };
};

/* ====================================================== */
/* WORKLOAD GENERATOR                                     */
/* ====================================================== */

const createWorkload = (
  id: string,
  name: string,
  taskType: WorkloadInput["taskType"],
  monthlyRequests: number
): WorkloadResult => {
  const workload: WorkloadInput = {
    name,

    provider: "openai",
    modelId: flagshipModel.id,

    taskType,
    qualityTier: "medium",

    monthlyRequests,

    inputTokens: 2000,
    outputTokens: 500,

    repeatedPrefixPercentage: 30,
    batchEligiblePercentage: 20,
  };

  const monthlyInputTokens =
    monthlyRequests * workload.inputTokens;

  const monthlyOutputTokens =
    monthlyRequests * workload.outputTokens;

  const currentCost = createCostBreakdown(
    (monthlyInputTokens * 5) / 1_000_000,
    (monthlyOutputTokens * 15) / 1_000_000
  );

  const optimizedCost = createCostBreakdown(
    (monthlyInputTokens * 2) / 1_000_000,
    (monthlyOutputTokens * 6) / 1_000_000
  );

  return {
    id,
    workload,

    currentModel: flagshipModel,
    recommendedModel: balancedModel,

    usage: {
      monthlyRequests,
      monthlyInputTokens,
      monthlyOutputTokens,

      monthlyTotalTokens:
        monthlyInputTokens + monthlyOutputTokens,
    },

    currentCost,
    optimizedCost,

    savings: createSavings(
      currentCost.total,
      optimizedCost.total
    ),

    strategies: STRATEGIES.map((strategy) =>
      createStrategy(
        strategy,
        currentCost.total,
        optimizedCost.total,
        1
      )
    ),

    alternatives: [
      createAlternative(
        1,
        balancedModel,
        workload,
        currentCost.total
      ),

      createAlternative(
        2,
        googleModel,
        workload,
        currentCost.total
      ),

      createAlternative(
        3,
        anthropicModel,
        workload,
        currentCost.total
      ),
    ],

    caching: {
      supported: false,
      applied: false,

      repeatedPrefixPercentage: 30,
      cacheHitRatePercentage: 0,

      eligibleInputTokens:
        monthlyInputTokens * 0.3,

      cachedInputTokens: 0,
      uncachedInputTokens: monthlyInputTokens,

      standardInputPrice: 2,
      cachedInputPrice: null,

      monthlySavings: 0,

      explanation:
        "Prompt caching is not applied in this demonstration.",
    },

    batch: {
      supported: false,
      applied: false,

      batchEligiblePercentage: 20,

      eligibleRequests: monthlyRequests * 0.2,
      processedBatchRequests: 0,
      standardRequests: monthlyRequests,

      batchInputTokens: 0,
      batchOutputTokens: 0,

      batchInputPrice: null,
      batchOutputPrice: null,

      monthlySavings: 0,

      explanation:
        "Batch processing is not applied in this demonstration.",
    },

    routing: {
      applied: false,
      destinations: [],
      monthlySavings: 0,

      routingAssumption:
        "All requests use the recommended demonstration model.",

      limitations: [
        "No routing optimization is applied.",
      ],
    },

    committedCapacity: {
      applied: false,
      hypothetical: true,

      discountPercentage: 20,

      eligibleMonthlyCost: optimizedCost.total,
      discountAmount: 0,
      finalMonthlyCost: optimizedCost.total,

      explanation:
        "The hypothetical capacity discount is disabled.",
    },

    recommendations: [
      "Evaluate the recommended lower-cost model.",
      "Measure response quality before migration.",
      "Monitor actual token usage and provider charges.",
    ],

    warnings: [
      "This workload contains illustrative demo data.",
    ],
  };
};

/* ====================================================== */
/* SAMPLE WORKLOADS                                       */
/* ====================================================== */

const workloads: WorkloadResult[] = [
  createWorkload(
    "00000000-0000-4000-8000-000000000011",
    "Customer Support Assistant",
    "chat",
    40_000
  ),

  createWorkload(
    "00000000-0000-4000-8000-000000000012",
    "Document Intelligence",
    "summarization",
    30_000
  ),

  createWorkload(
    "00000000-0000-4000-8000-000000000013",
    "AI Code Assistant",
    "code",
    20_000
  ),

  createWorkload(
    "00000000-0000-4000-8000-000000000014",
    "Knowledge Retrieval",
    "rag",
    10_000
  ),
];

/* ====================================================== */
/* AGGREGATE FINANCIAL METRICS                            */
/* ====================================================== */

const currentMonthlyCost = workloads.reduce(
  (total, item) => total + item.currentCost.total,
  0
);

const optimizedMonthlyCost = workloads.reduce(
  (total, item) => total + item.optimizedCost.total,
  0
);

const summary = createSavings(
  currentMonthlyCost,
  optimizedMonthlyCost
);

/* ====================================================== */
/* RECOMMENDATIONS                                        */
/* ====================================================== */

const recommendations: OptimizationRecommendation[] = [
  {
    id: "00000000-0000-4000-8000-000000000021",

    strategy: "model-selection",

    title: "Switch to a more efficient model",

    description:
      "Evaluate lower-cost models for workloads that do not require flagship capabilities.",

    priority: "high",
    status: "recommended",

    estimatedMonthlySavings:
      summary.monthlySavings,

    estimatedAnnualSavings:
      summary.annualSavings,

    affectedWorkloadIds: workloads.map(
      (workload) => workload.id
    ),

    implementationSteps: [
      "Select representative workload samples.",
      "Evaluate the recommended model against the current model.",
      "Compare response quality and latency.",
      "Gradually migrate validated workloads.",
      "Monitor actual infrastructure spending.",
    ],

    benefits: [
      "Lower estimated inference costs.",
      "More efficient resource allocation.",
      "Reduced projected annual spending.",
    ],

    limitations: [
      "Pricing is illustrative.",
      "Quality compatibility is not independently verified.",
    ],

    sourceUrls: [
      flagshipModel.pricingSourceUrl,
    ],
  },

  {
    id: "00000000-0000-4000-8000-000000000022",

    strategy: "prompt-caching",

    title: "Evaluate prompt caching",

    description:
      "Investigate repeated prompt prefixes for potential future caching opportunities.",

    priority: "medium",
    status: "optional",

    estimatedMonthlySavings: 0,
    estimatedAnnualSavings: 0,

    affectedWorkloadIds: workloads.map(
      (workload) => workload.id
    ),

    implementationSteps: [
      "Identify repeated system prompts.",
      "Review provider caching requirements.",
      "Measure cache eligibility and hit rates.",
    ],

    benefits: [
      "Potential reduction in repeated input processing.",
    ],

    limitations: [
      "No caching savings are included in this demo.",
    ],

    sourceUrls: [
      flagshipModel.pricingSourceUrl,
    ],
  },
];

/* ====================================================== */
/* COMPLETE DEMONSTRATION REPORT                          */
/* ====================================================== */

export const demoReport: OptimizationReport = {
  id: DEMO_REPORT_ID,

  version: 1,
  currency: "USD",
  visibility: "private",

  createdAt: DEMO_DATE,

  settings: {
    modelSelection: true,
    promptCaching: true,
    batchProcessing: true,
    smartRouting: true,
    committedCapacity: false,
  },

  summary,

  metrics: {
    totalWorkloads: workloads.length,

    totalProviders: 1,
    totalModels: 1,

    monthlyRequests: 100_000,

    monthlyInputTokens: 200_000_000,
    monthlyOutputTokens: 50_000_000,
    monthlyTotalTokens: 250_000_000,

    cachedInputTokens: 0,
    batchProcessedRequests: 0,

    enabledStrategies: 4,
    appliedStrategies: 1,
  },

  workloads,

  strategySavings: STRATEGIES.map((strategy) =>
    createStrategy(
      strategy,
      currentMonthlyCost,
      optimizedMonthlyCost,
      workloads.length
    )
  ),

  recommendations,

  assumptions: {
    committedCapacityDiscountPercentage: 20,
    routingPercentage: 0,
    cacheHitRatePercentage: 0,

    annualProjectionMonths: 12,

    pricingCatalogVersion: "demo-1.0.0",
    pricingVerifiedAt: DEMO_DATE,

    calculationEngineVersion: "demo-1.0.0",

    assumptions: [
      "All model prices are illustrative and unverified.",
      "Monthly workload volume remains constant.",
      "Annual costs are projected over twelve months.",
      "Only model-selection savings are applied.",
      "Caching, batch processing and routing savings are excluded.",
      "Committed capacity discounts are disabled.",
      "This report is intended exclusively for frontend UI testing.",
    ],
  },

  pricingSources: [
    {
      provider: "openai",
      providerName: "OpenAI — reference only",

      url: flagshipModel.pricingSourceUrl,

      verifiedAt: DEMO_DATE,

      modelIds: [
        flagshipModel.id,
        balancedModel.id,
      ],
    },

    {
      provider: "google",
      providerName: "Google — reference only",

      url: googleModel.pricingSourceUrl,

      verifiedAt: DEMO_DATE,

      modelIds: [googleModel.id],
    },

    {
      provider: "anthropic",
      providerName: "Anthropic — reference only",

      url: anthropicModel.pricingSourceUrl,

      verifiedAt: DEMO_DATE,

      modelIds: [anthropicModel.id],
    },
  ],

  warnings: [
    {
      code: "UNVERIFIED_PRICING",

      severity: "warning",

      message:
        "Demo Mode: All model names, prices and financial estimates are illustrative. Do not use this report for purchasing decisions.",
    },

    {
      code: "QUALITY_TIER_ASSUMPTION",

      severity: "info",

      message:
        "Model quality compatibility is assumed for demonstration purposes.",
    },
  ],

  messaging: {
    outcome: "significant-savings",

    headline: "Unlock your AI cost-saving potential.",

    description:
      "Explore how TokenWise presents optimization insights using illustrative workload data.",

    showMeterlinePromotion: true,
    showPricingUpdates: false,
    showLeadCapture: true,
  },
};

export default demoReport;