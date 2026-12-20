import { z } from "zod";

import {
  PROVIDERS,
  MODEL_TIERS,
  TASK_TYPES,
  QUALITY_TIERS,
  OPTIMIZATION_STRATEGIES,
} from "../types/workload";

import { SPEND_BANDS } from "../types/results";

import {
  workloadInputSchema,
  optimizationSettingsSchema,
  modelPricingSchema,
  MAX_WORKLOADS,
} from "./workloadSchema";

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

export const MAX_MODEL_ALTERNATIVES = 3;

export const ANNUAL_PROJECTION_MONTHS = 12;

export const COMMITTED_CAPACITY_DISCOUNT = 20;

const FINANCIAL_TOLERANCE = 0.01;

const PERCENTAGE_TOLERANCE = 0.01;

/* ====================================================== */
/* VALIDATION HELPERS                                     */
/* ====================================================== */

const nonNegativeNumber = z
  .number()
  .finite()
  .nonnegative();

const nonNegativeInteger = z
  .number()
  .int()
  .nonnegative()
  .max(Number.MAX_SAFE_INTEGER);

const percentageSchema = z
  .number()
  .finite()
  .min(0)
  .max(100);

const signedAmountSchema = z
  .number()
  .finite();

const identifierSchema = z
  .string()
  .trim()
  .min(1)
  .max(200);

const timestampSchema = z
  .string()
  .datetime();

const descriptionSchema = z
  .string()
  .trim()
  .min(1)
  .max(5000);

const descriptionListSchema = z
  .array(descriptionSchema)
  .max(100);

const secureUrlSchema = z
  .string()
  .url()
  .refine(
    (value) => value.startsWith("https://"),
    "Only HTTPS URLs are allowed."
  );

const currencySchema = z.literal("USD");

const approximatelyEqual = (
  first: number,
  second: number,
  tolerance = FINANCIAL_TOLERANCE
): boolean =>
  Math.abs(first - second) <= tolerance;

const sum = (values: number[]): number =>
  values.reduce(
    (total, value) => total + value,
    0
  );

/* ====================================================== */
/* MODEL SNAPSHOT                                         */
/* ====================================================== */

export const modelSnapshotSchema = z
  .object({
    id: identifierSchema,

    name: identifierSchema,

    provider: z.enum(PROVIDERS),

    tier: z.enum(MODEL_TIERS),

    pricing: modelPricingSchema,

    pricingSourceUrl: secureUrlSchema,

    qualitySourceUrl: secureUrlSchema,

    verifiedAt: timestampSchema,
  })
  .strict();

/* ====================================================== */
/* TOKEN USAGE                                            */
/* ====================================================== */

export const tokenUsageSchema = z
  .object({
    monthlyRequests: nonNegativeInteger,

    monthlyInputTokens: nonNegativeInteger,

    monthlyOutputTokens: nonNegativeInteger,

    monthlyTotalTokens: nonNegativeInteger,
  })
  .strict()
  .superRefine((data, context) => {
    const expectedTotal =
      data.monthlyInputTokens +
      data.monthlyOutputTokens;

    if (
      data.monthlyTotalTokens !== expectedTotal
    ) {
      context.addIssue({
        code: "custom",
        path: ["monthlyTotalTokens"],
        message:
          "Total tokens must equal input and output tokens.",
      });
    }
  });

/* ====================================================== */
/* COST BREAKDOWN                                         */
/* ====================================================== */

export const costBreakdownSchema = z
  .object({
    currency: currencySchema,

    inputCost: nonNegativeNumber,

    outputCost: nonNegativeNumber,

    cachedInputCost: nonNegativeNumber,

    batchInputCost: nonNegativeNumber,

    batchOutputCost: nonNegativeNumber,

    subtotal: nonNegativeNumber,

    committedCapacityDiscount:
      nonNegativeNumber,

    total: nonNegativeNumber,
  })
  .strict()
  .superRefine((data, context) => {
    const expectedSubtotal = sum([
      data.inputCost,
      data.outputCost,
      data.cachedInputCost,
      data.batchInputCost,
      data.batchOutputCost,
    ]);

    if (
      !approximatelyEqual(
        data.subtotal,
        expectedSubtotal
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["subtotal"],
        message:
          "Subtotal does not match the cost components.",
      });
    }

    if (
      data.committedCapacityDiscount >
      data.subtotal
    ) {
      context.addIssue({
        code: "custom",
        path: ["committedCapacityDiscount"],
        message:
          "Discount cannot exceed the subtotal.",
      });
    }

    const expectedTotal =
      data.subtotal -
      data.committedCapacityDiscount;

    if (
      !approximatelyEqual(
        data.total,
        expectedTotal
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["total"],
        message:
          "Total must equal subtotal minus discount.",
      });
    }
  });

/* ====================================================== */
/* SAVINGS METRICS                                        */
/* ====================================================== */

export const savingsMetricsSchema = z
  .object({
    currency: currencySchema,

    currentMonthlyCost: nonNegativeNumber,

    optimizedMonthlyCost: nonNegativeNumber,

    monthlySavings: signedAmountSchema,

    annualSavings: signedAmountSchema,

    savingsPercentage: z
      .number()
      .finite()
      .max(100),

    currentAnnualCost: nonNegativeNumber,

    optimizedAnnualCost: nonNegativeNumber,
  })
  .strict()
  .superRefine((data, context) => {
    const expectedMonthlySavings =
      data.currentMonthlyCost -
      data.optimizedMonthlyCost;

    const expectedAnnualSavings =
      expectedMonthlySavings *
      ANNUAL_PROJECTION_MONTHS;

    const expectedPercentage =
      data.currentMonthlyCost > 0
        ? (
            expectedMonthlySavings /
            data.currentMonthlyCost
          ) * 100
        : 0;

    const checks = [
      {
        field: "monthlySavings",
        actual: data.monthlySavings,
        expected: expectedMonthlySavings,
      },

      {
        field: "annualSavings",
        actual: data.annualSavings,
        expected: expectedAnnualSavings,
      },

      {
        field: "currentAnnualCost",
        actual: data.currentAnnualCost,
        expected:
          data.currentMonthlyCost *
          ANNUAL_PROJECTION_MONTHS,
      },

      {
        field: "optimizedAnnualCost",
        actual: data.optimizedAnnualCost,
        expected:
          data.optimizedMonthlyCost *
          ANNUAL_PROJECTION_MONTHS,
      },

      {
        field: "savingsPercentage",
        actual: data.savingsPercentage,
        expected: expectedPercentage,
      },
    ];

    for (const check of checks) {
      if (
        !approximatelyEqual(
          check.actual,
          check.expected
        )
      ) {
        context.addIssue({
          code: "custom",
          path: [check.field],
          message:
            `Invalid ${check.field} calculation.`,
        });
      }
    }
  });

/* ====================================================== */
/* OPTIMIZATION ASSUMPTIONS                               */
/* ====================================================== */

export const optimizationAssumptionsSchema = z
  .object({
    committedCapacityDiscountPercentage:
      z.literal(COMMITTED_CAPACITY_DISCOUNT),

    routingPercentage: percentageSchema,

    cacheHitRatePercentage: percentageSchema,

    annualProjectionMonths:
      z.literal(ANNUAL_PROJECTION_MONTHS),

    pricingCatalogVersion: identifierSchema,

    pricingVerifiedAt: timestampSchema,

    calculationEngineVersion: identifierSchema,

    assumptions: descriptionListSchema,
  })
  .strict();

/* ====================================================== */
/* STRATEGY SAVINGS                                       */
/* ====================================================== */

export const strategySavingsSchema = z
  .object({
    strategy: z.enum(OPTIMIZATION_STRATEGIES),

    enabled: z.boolean(),

    applied: z.boolean(),

    costBefore: nonNegativeNumber,

    costAfter: nonNegativeNumber,

    monthlySavings: signedAmountSchema,

    annualSavings: signedAmountSchema,

    savingsPercentage: z
      .number()
      .finite()
      .max(100),

    affectedWorkloads: nonNegativeInteger.max(
      MAX_WORKLOADS
    ),

    explanation: descriptionSchema,

    limitations: descriptionListSchema,
  })
  .strict()
  .superRefine((data, context) => {
    if (data.applied && !data.enabled) {
      context.addIssue({
        code: "custom",
        path: ["applied"],
        message:
          "A disabled strategy cannot be applied.",
      });
    }

    const expectedSavings =
      data.costBefore - data.costAfter;

    const expectedPercentage =
      data.costBefore > 0
        ? (
            expectedSavings /
            data.costBefore
          ) * 100
        : 0;

    if (
      !approximatelyEqual(
        data.monthlySavings,
        expectedSavings
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["monthlySavings"],
        message:
          "Strategy savings do not reconcile.",
      });
    }

    if (
      !approximatelyEqual(
        data.annualSavings,
        data.monthlySavings *
          ANNUAL_PROJECTION_MONTHS
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["annualSavings"],
        message:
          "Invalid annual strategy savings.",
      });
    }

    if (
      !approximatelyEqual(
        data.savingsPercentage,
        expectedPercentage
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["savingsPercentage"],
        message:
          "Invalid strategy savings percentage.",
      });
    }

    if (
      !data.applied &&
      (
        !approximatelyEqual(
          data.monthlySavings,
          0
        ) ||
        data.affectedWorkloads !== 0
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["applied"],
        message:
          "Unapplied strategies cannot claim savings or affected workloads.",
      });
    }
  });

/* ====================================================== */
/* PROMPT CACHING ANALYSIS                                */
/* ====================================================== */

export const cachingAnalysisSchema = z
  .object({
    supported: z.boolean(),

    applied: z.boolean(),

    repeatedPrefixPercentage: percentageSchema,

    cacheHitRatePercentage: percentageSchema,

    eligibleInputTokens: nonNegativeInteger,

    cachedInputTokens: nonNegativeInteger,

    uncachedInputTokens: nonNegativeInteger,

    standardInputPrice: nonNegativeNumber,

    cachedInputPrice:
      nonNegativeNumber.nullable(),

    monthlySavings: nonNegativeNumber,

    explanation: descriptionSchema,
  })
  .strict()
  .superRefine((data, context) => {
    if (
      data.applied &&
      (
        !data.supported ||
        data.cachedInputPrice === null
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["applied"],
        message:
          "Caching requires provider support and a valid cached input price.",
      });
    }

    if (
      data.cachedInputTokens >
      data.eligibleInputTokens
    ) {
      context.addIssue({
        code: "custom",
        path: ["cachedInputTokens"],
        message:
          "Cached tokens cannot exceed eligible tokens.",
      });
    }

    if (
      !data.applied &&
      (
        data.cachedInputTokens > 0 ||
        data.monthlySavings > 0
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["monthlySavings"],
        message:
          "Unapplied caching cannot generate savings.",
      });
    }
  });

/* ====================================================== */
/* BATCH PROCESSING ANALYSIS                              */
/* ====================================================== */

export const batchAnalysisSchema = z
  .object({
    supported: z.boolean(),

    applied: z.boolean(),

    batchEligiblePercentage: percentageSchema,

    eligibleRequests: nonNegativeInteger,

    processedBatchRequests: nonNegativeInteger,

    standardRequests: nonNegativeInteger,

    batchInputTokens: nonNegativeInteger,

    batchOutputTokens: nonNegativeInteger,

    batchInputPrice:
      nonNegativeNumber.nullable(),

    batchOutputPrice:
      nonNegativeNumber.nullable(),

    monthlySavings: nonNegativeNumber,

    explanation: descriptionSchema,
  })
  .strict()
  .superRefine((data, context) => {
    if (
      data.applied &&
      (
        !data.supported ||
        data.batchInputPrice === null ||
        data.batchOutputPrice === null
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["applied"],
        message:
          "Batch processing requires supported batch pricing.",
      });
    }

    if (
      data.processedBatchRequests >
      data.eligibleRequests
    ) {
      context.addIssue({
        code: "custom",
        path: ["processedBatchRequests"],
        message:
          "Batch requests cannot exceed eligible requests.",
      });
    }

    if (
      !data.applied &&
      (
        data.processedBatchRequests > 0 ||
        data.batchInputTokens > 0 ||
        data.batchOutputTokens > 0 ||
        data.monthlySavings > 0
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["applied"],
        message:
          "Unapplied batch processing cannot claim usage or savings.",
      });
    }
  });

/* ====================================================== */
/* ROUTING DESTINATION                                    */
/* ====================================================== */

export const routingDestinationSchema = z
  .object({
    model: modelSnapshotSchema,

    requestPercentage: percentageSchema,

    monthlyRequests: nonNegativeInteger,

    monthlyInputTokens: nonNegativeInteger,

    monthlyOutputTokens: nonNegativeInteger,

    monthlyCost: nonNegativeNumber,
  })
  .strict();

/* ====================================================== */
/* SMART ROUTING ANALYSIS                                 */
/* ====================================================== */

export const routingAnalysisSchema = z
  .object({
    applied: z.boolean(),

    destinations: z
      .array(routingDestinationSchema)
      .max(20),

    monthlySavings: nonNegativeNumber,

    routingAssumption: descriptionSchema,

    limitations: descriptionListSchema,
  })
  .strict()
  .superRefine((data, context) => {
    if (data.applied) {
      if (data.destinations.length < 2) {
        context.addIssue({
          code: "custom",
          path: ["destinations"],
          message:
            "Applied routing requires at least two destinations.",
        });
      }

      const totalPercentage = sum(
        data.destinations.map(
          (destination) =>
            destination.requestPercentage
        )
      );

      if (
        !approximatelyEqual(
          totalPercentage,
          100,
          PERCENTAGE_TOLERANCE
        )
      ) {
        context.addIssue({
          code: "custom",
          path: ["destinations"],
          message:
            "Routing percentages must total 100%.",
        });
      }

      const modelKeys = data.destinations.map(
        ({ model }) =>
          `${model.provider}:${model.id}`
      );

      if (
        new Set(modelKeys).size !==
        modelKeys.length
      ) {
        context.addIssue({
          code: "custom",
          path: ["destinations"],
          message:
            "Duplicate routing destinations are not allowed.",
        });
      }
    } else if (
      data.destinations.length > 0 ||
      data.monthlySavings > 0
    ) {
      context.addIssue({
        code: "custom",
        path: ["applied"],
        message:
          "Unapplied routing cannot contain destinations or savings.",
      });
    }
  });

/* ====================================================== */
/* COMMITTED CAPACITY ANALYSIS                            */
/* ====================================================== */

export const committedCapacityAnalysisSchema = z
  .object({
    applied: z.boolean(),

    hypothetical: z.literal(true),

    discountPercentage: z.literal(
      COMMITTED_CAPACITY_DISCOUNT
    ),

    eligibleMonthlyCost: nonNegativeNumber,

    discountAmount: nonNegativeNumber,

    finalMonthlyCost: nonNegativeNumber,

    explanation: descriptionSchema,
  })
  .strict()
  .superRefine((data, context) => {
    const expectedDiscount = data.applied
      ? data.eligibleMonthlyCost *
        (data.discountPercentage / 100)
      : 0;

    if (
      !approximatelyEqual(
        data.discountAmount,
        expectedDiscount
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["discountAmount"],
        message:
          "Invalid committed capacity discount.",
      });
    }

    const expectedFinalCost =
      data.eligibleMonthlyCost -
      data.discountAmount;

    if (
      !approximatelyEqual(
        data.finalMonthlyCost,
        expectedFinalCost
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["finalMonthlyCost"],
        message:
          "Invalid final committed capacity cost.",
      });
    }
  });

/* ====================================================== */
/* MODEL ALTERNATIVE                                      */
/* ====================================================== */

export const modelAlternativeSchema = z
  .object({
    rank: z
      .number()
      .int()
      .min(1)
      .max(MAX_MODEL_ALTERNATIVES),

    model: modelSnapshotSchema,

    compatible: z.boolean(),

    taskType: z.enum(TASK_TYPES),

    requiredQualityTier: z.enum(QUALITY_TIERS),

    supportedQualityTiers: z
      .array(z.enum(QUALITY_TIERS))
      .min(1)
      .max(3),

    estimatedMonthlyCost: nonNegativeNumber,

    estimatedAnnualCost: nonNegativeNumber,

    monthlySavings: signedAmountSchema,

    annualSavings: signedAmountSchema,

    savingsPercentage: z
      .number()
      .finite()
      .max(100),

    supportsPromptCaching: z.boolean(),

    supportsBatchProcessing: z.boolean(),

    recommendationReason: descriptionSchema,

    tradeOffs: descriptionListSchema,
  })
  .strict()
  .superRefine((data, context) => {
    if (
      data.compatible &&
      !data.supportedQualityTiers.includes(
        data.requiredQualityTier
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["compatible"],
        message:
          "Model does not satisfy the required quality tier.",
      });
    }

    if (
      !approximatelyEqual(
        data.estimatedAnnualCost,
        data.estimatedMonthlyCost *
          ANNUAL_PROJECTION_MONTHS
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["estimatedAnnualCost"],
        message:
          "Invalid annual alternative cost.",
      });
    }

    if (
      !approximatelyEqual(
        data.annualSavings,
        data.monthlySavings *
          ANNUAL_PROJECTION_MONTHS
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["annualSavings"],
        message:
          "Invalid annual alternative savings.",
      });
    }
  });

/* ====================================================== */
/* MODEL ALTERNATIVES COLLECTION                          */
/* ====================================================== */

export const modelAlternativesSchema = z
  .array(modelAlternativeSchema)
  .max(MAX_MODEL_ALTERNATIVES)
  .superRefine((alternatives, context) => {
    const modelKeys = new Set<string>();

    alternatives.forEach(
      (alternative, index) => {
        if (alternative.rank !== index + 1) {
          context.addIssue({
            code: "custom",
            path: [index, "rank"],
            message:
              "Alternative ranks must be sequential.",
          });
        }

        if (!alternative.compatible) {
          context.addIssue({
            code: "custom",
            path: [index, "compatible"],
            message:
              "Recommended alternatives must be compatible.",
          });
        }

        const key =
          `${alternative.model.provider}:${alternative.model.id}`;

        if (modelKeys.has(key)) {
          context.addIssue({
            code: "custom",
            path: [index, "model"],
            message:
              "Duplicate model alternatives are not allowed.",
          });
        }

        modelKeys.add(key);
      }
    );
  });

/* ====================================================== */
/* STRATEGY COLLECTION                                    */
/* ====================================================== */

export const strategyCollectionSchema = z
  .array(strategySavingsSchema)
  .max(OPTIMIZATION_STRATEGIES.length)
  .superRefine((strategies, context) => {
    const seen = new Set<string>();

    strategies.forEach((strategy, index) => {
      if (seen.has(strategy.strategy)) {
        context.addIssue({
          code: "custom",
          path: [index, "strategy"],
          message:
            "Duplicate optimization strategy.",
        });
      }

      seen.add(strategy.strategy);

      if (index > 0) {
        const previous = strategies[index - 1];

        if (
          !approximatelyEqual(
            previous.costAfter,
            strategy.costBefore
          )
        ) {
          context.addIssue({
            code: "custom",
            path: [index, "costBefore"],
            message:
              "Strategy costs must form a continuous incremental calculation.",
          });
        }
      }
    });
  });

/* ====================================================== */
/* WORKLOAD RESULT                                        */
/* ====================================================== */

export const workloadResultSchema = z
  .object({
    id: identifierSchema,

    workload: workloadInputSchema,

    currentModel: modelSnapshotSchema,

    recommendedModel: modelSnapshotSchema,

    usage: tokenUsageSchema,

    currentCost: costBreakdownSchema,

    optimizedCost: costBreakdownSchema,

    savings: savingsMetricsSchema,

    strategies: strategyCollectionSchema,

    alternatives: modelAlternativesSchema,

    caching: cachingAnalysisSchema,

    batch: batchAnalysisSchema,

    routing: routingAnalysisSchema,

    committedCapacity:
      committedCapacityAnalysisSchema,

    recommendations: descriptionListSchema,

    warnings: descriptionListSchema,
  })
  .strict()
  .superRefine((data, context) => {
    /* Current model identity */

    if (
      data.currentModel.id !==
        data.workload.modelId ||
      data.currentModel.provider !==
        data.workload.provider
    ) {
      context.addIssue({
        code: "custom",
        path: ["currentModel"],
        message:
          "Current model does not match the workload configuration.",
      });
    }

    /* Monthly token usage */

    const expectedInputTokens =
      data.workload.monthlyRequests *
      data.workload.inputTokens;

    const expectedOutputTokens =
      data.workload.monthlyRequests *
      data.workload.outputTokens;

    if (
      data.usage.monthlyRequests !==
        data.workload.monthlyRequests ||
      data.usage.monthlyInputTokens !==
        expectedInputTokens ||
      data.usage.monthlyOutputTokens !==
        expectedOutputTokens
    ) {
      context.addIssue({
        code: "custom",
        path: ["usage"],
        message:
          "Token usage does not match workload parameters.",
      });
    }

    /* Financial reconciliation */

    if (
      !approximatelyEqual(
        data.currentCost.total,
        data.savings.currentMonthlyCost
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["currentCost", "total"],
        message:
          "Current cost does not match the savings summary.",
      });
    }

    if (
      !approximatelyEqual(
        data.optimizedCost.total,
        data.savings.optimizedMonthlyCost
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["optimizedCost", "total"],
        message:
          "Optimized cost does not match the savings summary.",
      });
    }

    /* Incremental savings reconciliation */

    const strategyTotal = sum(
      data.strategies.map(
        (strategy) => strategy.monthlySavings
      )
    );

    if (
      !approximatelyEqual(
        strategyTotal,
        data.savings.monthlySavings
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["strategies"],
        message:
          "Incremental strategy savings do not match workload savings.",
      });
    }

    if (data.strategies.length > 0) {
      const first = data.strategies[0];

      const last =
        data.strategies[
          data.strategies.length - 1
        ];

      if (
        !approximatelyEqual(
          first.costBefore,
          data.currentCost.total
        ) ||
        !approximatelyEqual(
          last.costAfter,
          data.optimizedCost.total
        )
      ) {
        context.addIssue({
          code: "custom",
          path: ["strategies"],
          message:
            "Strategy calculation boundaries do not match workload costs.",
        });
      }
    }

    /* Caching usage limits */

    if (
      data.caching.eligibleInputTokens >
      data.usage.monthlyInputTokens
    ) {
      context.addIssue({
        code: "custom",
        path: ["caching"],
        message:
          "Caching eligibility exceeds monthly input tokens.",
      });
    }

    /* Batch request reconciliation */

    if (
      data.batch.eligibleRequests >
        data.usage.monthlyRequests ||
      data.batch.processedBatchRequests +
        data.batch.standardRequests !==
        data.usage.monthlyRequests
    ) {
      context.addIssue({
        code: "custom",
        path: ["batch"],
        message:
          "Batch and standard requests do not reconcile.",
      });
    }

    /* Prevent overlapping cached and batch tokens */

    if (
      data.caching.cachedInputTokens +
        data.batch.batchInputTokens >
      data.usage.monthlyInputTokens
    ) {
      context.addIssue({
        code: "custom",
        path: ["caching", "cachedInputTokens"],
        message:
          "Cached and batch input tokens exceed total input usage.",
      });
    }

    /* Routing reconciliation */

    if (data.routing.applied) {
      const destinations =
        data.routing.destinations;

      const routedRequests = sum(
        destinations.map(
          (item) => item.monthlyRequests
        )
      );

      const routedInputTokens = sum(
        destinations.map(
          (item) => item.monthlyInputTokens
        )
      );

      const routedOutputTokens = sum(
        destinations.map(
          (item) => item.monthlyOutputTokens
        )
      );

      if (
        routedRequests !==
          data.usage.monthlyRequests ||
        routedInputTokens !==
          data.usage.monthlyInputTokens ||
        routedOutputTokens !==
          data.usage.monthlyOutputTokens
      ) {
        context.addIssue({
          code: "custom",
          path: ["routing", "destinations"],
          message:
            "Routing destinations must preserve total workload usage.",
        });
      }
    }

    /* Alternative cost reconciliation */

    data.alternatives.forEach(
      (alternative, index) => {
        const expectedSavings =
          data.currentCost.total -
          alternative.estimatedMonthlyCost;

        const expectedPercentage =
          data.currentCost.total > 0
            ? (
                expectedSavings /
                data.currentCost.total
              ) * 100
            : 0;

        if (
          !approximatelyEqual(
            alternative.monthlySavings,
            expectedSavings
          ) ||
          !approximatelyEqual(
            alternative.savingsPercentage,
            expectedPercentage
          )
        ) {
          context.addIssue({
            code: "custom",
            path: [index, "alternatives"],
            message:
              "Alternative savings do not match the current workload cost.",
          });
        }

        if (
          alternative.taskType !==
            data.workload.taskType ||
          alternative.requiredQualityTier !==
            data.workload.qualityTier
        ) {
          context.addIssue({
            code: "custom",
            path: ["alternatives", index],
            message:
              "Alternative does not match workload requirements.",
          });
        }
      }
    );
  });

/* ====================================================== */
/* OPTIMIZATION RECOMMENDATION                            */
/* ====================================================== */

export const optimizationRecommendationSchema = z
  .object({
    id: identifierSchema,

    strategy: z.enum(OPTIMIZATION_STRATEGIES),

    title: identifierSchema,

    description: descriptionSchema,

    priority: z.enum([
      "high",
      "medium",
      "low",
    ]),

    status: z.enum([
      "recommended",
      "optional",
      "not-applicable",
    ]),

    estimatedMonthlySavings: nonNegativeNumber,

    estimatedAnnualSavings: nonNegativeNumber,

    affectedWorkloadIds: z
      .array(identifierSchema)
      .max(MAX_WORKLOADS),

    implementationSteps: descriptionListSchema,

    benefits: descriptionListSchema,

    limitations: descriptionListSchema,

    sourceUrls: z
      .array(secureUrlSchema)
      .max(20),
  })
  .strict()
  .superRefine((data, context) => {
    if (
      !approximatelyEqual(
        data.estimatedAnnualSavings,
        data.estimatedMonthlySavings *
          ANNUAL_PROJECTION_MONTHS
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["estimatedAnnualSavings"],
        message:
          "Invalid annual recommendation savings.",
      });
    }
  });

/* ====================================================== */
/* ANALYSIS METRICS                                       */
/* ====================================================== */

export const analysisMetricsSchema = z
  .object({
    totalWorkloads: nonNegativeInteger.max(
      MAX_WORKLOADS
    ),

    totalProviders: nonNegativeInteger.max(
      PROVIDERS.length
    ),

    totalModels: nonNegativeInteger,

    monthlyRequests: nonNegativeInteger,

    monthlyInputTokens: nonNegativeInteger,

    monthlyOutputTokens: nonNegativeInteger,

    monthlyTotalTokens: nonNegativeInteger,

    cachedInputTokens: nonNegativeInteger,

    batchProcessedRequests: nonNegativeInteger,

    enabledStrategies: nonNegativeInteger.max(5),

    appliedStrategies: nonNegativeInteger.max(5),
  })
  .strict()
  .superRefine((data, context) => {
    if (
      data.monthlyTotalTokens !==
      data.monthlyInputTokens +
        data.monthlyOutputTokens
    ) {
      context.addIssue({
        code: "custom",
        path: ["monthlyTotalTokens"],
        message: "Invalid aggregate token count.",
      });
    }

    if (
      data.cachedInputTokens >
      data.monthlyInputTokens
    ) {
      context.addIssue({
        code: "custom",
        path: ["cachedInputTokens"],
        message:
          "Cached tokens exceed input token usage.",
      });
    }

    if (
      data.batchProcessedRequests >
      data.monthlyRequests
    ) {
      context.addIssue({
        code: "custom",
        path: ["batchProcessedRequests"],
        message:
          "Batch requests exceed monthly requests.",
      });
    }

    if (
      data.appliedStrategies >
      data.enabledStrategies
    ) {
      context.addIssue({
        code: "custom",
        path: ["appliedStrategies"],
        message:
          "Applied strategies exceed enabled strategies.",
      });
    }
  });

/* ====================================================== */
/* ANALYSIS WARNINGS                                      */
/* ====================================================== */

export const analysisWarningSchema = z
  .object({
    code: z.enum([
      "UNVERIFIED_PRICING",
      "QUALITY_TIER_ASSUMPTION",
      "CACHE_HIT_ASSUMPTION",
      "ROUTING_ASSUMPTION",
      "BATCH_LATENCY",
      "COMMITTED_CAPACITY_ASSUMPTION",
      "NO_COMPATIBLE_ALTERNATIVE",
      "LOW_SPEND",
      "ALREADY_EFFICIENT",
      "PRICING_CHANGED",
      "PROVIDER_LIMITATION",
    ]),

    message: descriptionSchema,

    severity: z.enum(["info", "warning"]),

    workloadId: identifierSchema.optional(),
  })
  .strict();

/* ====================================================== */
/* RESULT MESSAGING                                       */
/* ====================================================== */

export const resultMessagingSchema = z
  .object({
    outcome: z.enum([
      "significant-savings",
      "moderate-savings",
      "already-efficient",
      "low-spend",
      "no-savings",
    ]),

    headline: identifierSchema,

    description: descriptionSchema,

    showMeterlinePromotion: z.boolean(),

    showPricingUpdates: z.boolean(),

    showLeadCapture: z.boolean(),
  })
  .strict();

/* ====================================================== */
/* PRICING SOURCES                                        */
/* ====================================================== */

export const pricingSourceSchema = z
  .object({
    provider: z.enum(PROVIDERS),

    providerName: identifierSchema,

    url: secureUrlSchema,

    verifiedAt: timestampSchema,

    modelIds: z
      .array(identifierSchema)
      .min(1)
      .max(100),
  })
  .strict();

/* ====================================================== */
/* COMPLETE OPTIMIZATION REPORT                           */
/* ====================================================== */

export const optimizationReportSchema = z
  .object({
    id: identifierSchema,

    version: z.literal(1),

    currency: currencySchema,

    visibility: z.enum([
      "private",
      "public",
    ]),

    createdAt: timestampSchema,

    settings: optimizationSettingsSchema,

    summary: savingsMetricsSchema,

    metrics: analysisMetricsSchema,

    workloads: z
      .array(workloadResultSchema)
      .min(1)
      .max(MAX_WORKLOADS),

    strategySavings: strategyCollectionSchema,

    recommendations: z
      .array(optimizationRecommendationSchema)
      .max(100),

    assumptions: optimizationAssumptionsSchema,

    pricingSources: z
      .array(pricingSourceSchema)
      .min(1)
      .max(100),

    warnings: z
      .array(analysisWarningSchema)
      .max(100),

    messaging: resultMessagingSchema,
  })
  .strict()
  .superRefine((data, context) => {
    /* Unique workload identifiers */

    const workloadIds = new Set(
      data.workloads.map(
        (workload) => workload.id
      )
    );

    if (
      workloadIds.size !==
      data.workloads.length
    ) {
      context.addIssue({
        code: "custom",
        path: ["workloads"],
        message:
          "Duplicate workload identifiers.",
      });
    }

    /* Aggregate workload count */

    if (
      data.metrics.totalWorkloads !==
      data.workloads.length
    ) {
      context.addIssue({
        code: "custom",
        path: ["metrics", "totalWorkloads"],
        message:
          "Workload count does not match report data.",
      });
    }

    /* Aggregate financial reconciliation */

    const currentTotal = sum(
      data.workloads.map(
        (workload) => workload.currentCost.total
      )
    );

    const optimizedTotal = sum(
      data.workloads.map(
        (workload) => workload.optimizedCost.total
      )
    );

    if (
      !approximatelyEqual(
        data.summary.currentMonthlyCost,
        currentTotal
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["summary", "currentMonthlyCost"],
        message:
          "Report current cost does not match workload totals.",
      });
    }

    if (
      !approximatelyEqual(
        data.summary.optimizedMonthlyCost,
        optimizedTotal
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["summary", "optimizedMonthlyCost"],
        message:
          "Report optimized cost does not match workload totals.",
      });
    }

    /* Aggregate strategy reconciliation */

    const strategyTotal = sum(
      data.strategySavings.map(
        (strategy) => strategy.monthlySavings
      )
    );

    if (
      !approximatelyEqual(
        strategyTotal,
        data.summary.monthlySavings
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["strategySavings"],
        message:
          "Aggregate strategy savings do not match total report savings.",
      });
    }

    if (data.strategySavings.length > 0) {
      const first = data.strategySavings[0];

      const last =
        data.strategySavings[
          data.strategySavings.length - 1
        ];

      if (
        !approximatelyEqual(
          first.costBefore,
          data.summary.currentMonthlyCost
        ) ||
        !approximatelyEqual(
          last.costAfter,
          data.summary.optimizedMonthlyCost
        )
      ) {
        context.addIssue({
          code: "custom",
          path: ["strategySavings"],
          message:
            "Aggregate strategy boundaries do not match report costs.",
        });
      }
    }

    /* Aggregate usage reconciliation */

    const usageChecks = [
      {
        field: "monthlyRequests",
        actual: data.metrics.monthlyRequests,
        expected: sum(
          data.workloads.map(
            ({ usage }) => usage.monthlyRequests
          )
        ),
      },

      {
        field: "monthlyInputTokens",
        actual: data.metrics.monthlyInputTokens,
        expected: sum(
          data.workloads.map(
            ({ usage }) => usage.monthlyInputTokens
          )
        ),
      },

      {
        field: "monthlyOutputTokens",
        actual: data.metrics.monthlyOutputTokens,
        expected: sum(
          data.workloads.map(
            ({ usage }) => usage.monthlyOutputTokens
          )
        ),
      },

      {
        field: "monthlyTotalTokens",
        actual: data.metrics.monthlyTotalTokens,
        expected: sum(
          data.workloads.map(
            ({ usage }) => usage.monthlyTotalTokens
          )
        ),
      },

      {
        field: "cachedInputTokens",
        actual: data.metrics.cachedInputTokens,
        expected: sum(
          data.workloads.map(
            ({ caching }) => caching.cachedInputTokens
          )
        ),
      },

      {
        field: "batchProcessedRequests",
        actual: data.metrics.batchProcessedRequests,
        expected: sum(
          data.workloads.map(
            ({ batch }) => batch.processedBatchRequests
          )
        ),
      },
    ];

    for (const check of usageChecks) {
      if (check.actual !== check.expected) {
        context.addIssue({
          code: "custom",
          path: ["metrics", check.field],
          message:
            `Invalid aggregate ${check.field}.`,
        });
      }
    }

    /* Enabled strategy count */

    const enabledCount = Object.values(
      data.settings
    ).filter(Boolean).length;

    if (
      data.metrics.enabledStrategies !==
      enabledCount
    ) {
      context.addIssue({
        code: "custom",
        path: ["metrics", "enabledStrategies"],
        message:
          "Enabled strategy count is inconsistent.",
      });
    }

    /* Applied strategy count */

    const appliedCount =
      data.strategySavings.filter(
        (strategy) => strategy.applied
      ).length;

    if (
      data.metrics.appliedStrategies !==
      appliedCount
    ) {
      context.addIssue({
        code: "custom",
        path: ["metrics", "appliedStrategies"],
        message:
          "Applied strategy count is inconsistent.",
      });
    }

    /* Strategy settings reconciliation */

    const strategySettings = {
      "model-selection":
        data.settings.modelSelection,

      "prompt-caching":
        data.settings.promptCaching,

      "batch-processing":
        data.settings.batchProcessing,

      "smart-routing":
        data.settings.smartRouting,

      "committed-capacity":
        data.settings.committedCapacity,
    };

    data.strategySavings.forEach(
      (strategy, index) => {
        if (
          strategy.enabled !==
          strategySettings[strategy.strategy]
        ) {
          context.addIssue({
            code: "custom",
            path: [
              "strategySavings",
              index,
              "enabled",
            ],
            message:
              "Strategy status does not match optimization settings.",
          });
        }
      }
    );

    /* Recommendation workload references */

    data.recommendations.forEach(
      (recommendation, index) => {
        const invalidReference =
          recommendation.affectedWorkloadIds.some(
            (id) => !workloadIds.has(id)
          );

        if (invalidReference) {
          context.addIssue({
            code: "custom",
            path: [
              "recommendations",
              index,
              "affectedWorkloadIds",
            ],
            message:
              "Recommendation references an unknown workload.",
          });
        }
      }
    );

    /* Conditional Meterline promotion */

    const shouldPromoteMeterline =
      data.summary.monthlySavings > 1000;

    if (
      data.messaging.showMeterlinePromotion !==
      shouldPromoteMeterline
    ) {
      context.addIssue({
        code: "custom",
        path: [
          "messaging",
          "showMeterlinePromotion",
        ],
        message:
          "Meterline promotion does not match the monthly savings threshold.",
      });
    }

    /* Low-spend and efficient-workload messaging */

    const shouldShowPricingUpdates =
      data.summary.currentMonthlyCost < 50 ||
      data.messaging.outcome === "already-efficient";

    if (
      shouldShowPricingUpdates &&
      !data.messaging.showPricingUpdates
    ) {
      context.addIssue({
        code: "custom",
        path: [
          "messaging",
          "showPricingUpdates",
        ],
        message:
          "Low-spend or efficient workloads must offer pricing updates.",
      });
    }
  });

/* ====================================================== */
/* ANALYZE RESPONSE                                       */
/* ====================================================== */

export const analyzeResponseSchema = z
  .object({
    reportId: identifierSchema,

    report: optimizationReportSchema,
  })
  .strict()
  .superRefine((data, context) => {
    if (data.reportId !== data.report.id) {
      context.addIssue({
        code: "custom",
        path: ["reportId"],
        message:
          "Report identifiers do not match.",
      });
    }
  });

/* ====================================================== */
/* PUBLIC WORKLOAD RESULT                                 */
/* ====================================================== */

export const publicWorkloadResultSchema = z
  .object({
    id: identifierSchema,

    label: z
      .string()
      .regex(
        /^Workload [1-9]\d*$/,
        "Public workload labels must be anonymized."
      ),

    taskType: z.enum(TASK_TYPES),

    qualityTier: z.enum(QUALITY_TIERS),

    currentModel: modelSnapshotSchema,

    recommendedModel: modelSnapshotSchema,

    usage: tokenUsageSchema,

    savings: savingsMetricsSchema,

    strategies: strategyCollectionSchema,

    alternatives: modelAlternativesSchema,
  })
  .strict();

/* ====================================================== */
/* PUBLIC OPTIMIZATION REPORT                             */
/* ====================================================== */

export const publicOptimizationReportSchema = z
  .object({
    publicId: identifierSchema,

    version: z.literal(1),

    currency: currencySchema,

    createdAt: timestampSchema,

    summary: savingsMetricsSchema,

    metrics: analysisMetricsSchema,

    workloads: z
      .array(publicWorkloadResultSchema)
      .min(1)
      .max(MAX_WORKLOADS),

    strategySavings: strategyCollectionSchema,

    assumptions: optimizationAssumptionsSchema,

    pricingSources: z
      .array(pricingSourceSchema)
      .min(1)
      .max(100),
  })
  .strict()
  .superRefine((data, context) => {
    if (
      data.metrics.totalWorkloads !==
      data.workloads.length
    ) {
      context.addIssue({
        code: "custom",
        path: ["metrics", "totalWorkloads"],
        message:
          "Public report workload count is inconsistent.",
      });
    }

    const currentTotal = sum(
      data.workloads.map(
        ({ savings }) =>
          savings.currentMonthlyCost
      )
    );

    const optimizedTotal = sum(
      data.workloads.map(
        ({ savings }) =>
          savings.optimizedMonthlyCost
      )
    );

    if (
      !approximatelyEqual(
        currentTotal,
        data.summary.currentMonthlyCost
      ) ||
      !approximatelyEqual(
        optimizedTotal,
        data.summary.optimizedMonthlyCost
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["summary"],
        message:
          "Public report costs do not reconcile.",
      });
    }

    const strategyTotal = sum(
      data.strategySavings.map(
        (strategy) => strategy.monthlySavings
      )
    );

    if (
      !approximatelyEqual(
        strategyTotal,
        data.summary.monthlySavings
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["strategySavings"],
        message:
          "Public report strategy savings do not reconcile.",
      });
    }
  });

/* ====================================================== */
/* REPORT SHARING                                         */
/* ====================================================== */

export const shareReportRequestSchema = z
  .object({
    reportId: identifierSchema,
  })
  .strict();

const shareUrlSchema = z.string().url().refine((value) => {
  const url = new URL(value);
  return url.protocol === "https:" || (
    url.protocol === "http:" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
  );
}, "Sharing requires HTTPS except for local development.");

export const shareReportResponseSchema = z
  .object({
    publicId: identifierSchema,

    publicUrl: shareUrlSchema,

    ogImageUrl: shareUrlSchema,

    createdAt: timestampSchema,
  })
  .strict();

/* ====================================================== */
/* LEAD CAPTURE                                           */
/* ====================================================== */

export const leadCaptureRequestSchema = z
  .object({
    reportId: identifierSchema,

    email: z
      .string()
      .trim()
      .max(254)
      .email("Enter a valid email address."),

    company: z
      .string()
      .trim()
      .min(1)
      .max(150)
      .optional(),

    role: z
      .string()
      .trim()
      .min(1)
      .max(100)
      .optional(),

    monthlySpendBand: z
      .enum(SPEND_BANDS)
      .optional(),

    pricingUpdatesConsent: z.boolean(),
  })
  .strict();

export const leadCaptureResponseSchema = z
  .object({
    success: z.boolean(),

    message: descriptionSchema,

    emailStatus: z.enum([
      "queued",
      "sent",
      "failed",
    ]),
  })
  .strict();

/* ====================================================== */
/* COST COMPARISON CHART                                  */
/* ====================================================== */

export const costComparisonChartDataSchema = z
  .object({
    name: identifierSchema,

    currentCost: nonNegativeNumber,

    optimizedCost: nonNegativeNumber,

    savings: signedAmountSchema,
  })
  .strict()
  .superRefine((data, context) => {
    if (
      !approximatelyEqual(
        data.savings,
        data.currentCost -
          data.optimizedCost
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["savings"],
        message:
          "Chart savings do not match cost values.",
      });
    }
  });

/* ====================================================== */
/* SAVINGS DISTRIBUTION CHART                             */
/* ====================================================== */

export const savingsDistributionChartDataSchema = z
  .object({
    strategy: z.enum(OPTIMIZATION_STRATEGIES),

    label: identifierSchema,

    value: nonNegativeNumber,

    percentage: percentageSchema,
  })
  .strict();

/* ====================================================== */
/* ANNUAL PROJECTION CHART                                */
/* ====================================================== */

export const annualProjectionChartDataSchema = z
  .object({
    month: z
      .number()
      .int()
      .min(1)
      .max(ANNUAL_PROJECTION_MONTHS),

    label: identifierSchema,

    currentCumulativeCost: nonNegativeNumber,

    optimizedCumulativeCost: nonNegativeNumber,

    cumulativeSavings: signedAmountSchema,
  })
  .strict()
  .superRefine((data, context) => {
    if (
      !approximatelyEqual(
        data.cumulativeSavings,
        data.currentCumulativeCost -
          data.optimizedCumulativeCost
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["cumulativeSavings"],
        message:
          "Invalid cumulative savings.",
      });
    }
  });

/* ====================================================== */
/* API ERROR                                              */
/* ====================================================== */

export const optimizationApiErrorSchema = z
  .object({
    // The Express error handler includes this envelope marker.
    success: z.literal(false).optional(),
    code: identifierSchema,

    message: descriptionSchema,

    details: z
      .record(
        z.string(),
        z.array(z.string())
      )
      .optional(),

    retryable: z.boolean(),
  })
  .strict();

/* ====================================================== */
/* VALIDATED TYPES                                        */
/* ====================================================== */

export type ValidatedOptimizationReport =
  z.infer<typeof optimizationReportSchema>;

export type ValidatedAnalyzeResponse =
  z.infer<typeof analyzeResponseSchema>;

export type ValidatedWorkloadResult =
  z.infer<typeof workloadResultSchema>;

export type ValidatedSavingsMetrics =
  z.infer<typeof savingsMetricsSchema>;

export type ValidatedModelAlternative =
  z.infer<typeof modelAlternativeSchema>;

export type ValidatedPublicOptimizationReport =
  z.infer<typeof publicOptimizationReportSchema>;

export type ValidatedShareReportRequest =
  z.infer<typeof shareReportRequestSchema>;

export type ValidatedShareReportResponse =
  z.infer<typeof shareReportResponseSchema>;

export type ValidatedLeadCaptureRequest =
  z.infer<typeof leadCaptureRequestSchema>;

export type ValidatedLeadCaptureResponse =
  z.infer<typeof leadCaptureResponseSchema>;

export type ValidatedOptimizationApiError =
  z.infer<typeof optimizationApiErrorSchema>;
