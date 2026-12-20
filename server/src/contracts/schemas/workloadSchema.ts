import { z } from "zod";

import {
  PROVIDERS,
  TASK_TYPES,
  QUALITY_TIERS,
  MODEL_TIERS,
  WORKLOAD_FIELDS,
} from "../types/workload.js";

/* ====================================================== */
/* VALIDATION LIMITS                                      */
/* ====================================================== */

export const MAX_WORKLOADS = 20;

export const MAX_AI_INPUT_LENGTH = 4000;

/* ====================================================== */
/* REUSABLE VALIDATORS                                    */
/* ====================================================== */

const percentageSchema = z
  .number()
  .min(0, "Percentage cannot be negative")
  .max(100, "Percentage cannot exceed 100");

const dateSchema = z.string().datetime();

const nonNegativePrice = z.number().min(0);

/* ====================================================== */
/* WORKLOAD INPUT SCHEMA                                  */
/* ====================================================== */

export const workloadInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Enter a workload name")
      .max(100, "Name is too long"),

    provider: z.enum(PROVIDERS),

    modelId: z.string().trim().min(1, "Select an AI model").max(200),

    taskType: z.enum(TASK_TYPES),

    qualityTier: z.enum(QUALITY_TIERS),

    monthlyRequests: z
      .number()
      .int("Requests must be a whole number")
      .min(1, "Enter at least one monthly request")
      .max(100_000_000, "Request limit exceeded"),

    inputTokens: z
      .number()
      .int("Tokens must be a whole number")
      .min(1, "Enter at least one input token")
      .max(2_000_000, "Input token limit exceeded"),

    outputTokens: z
      .number()
      .int("Tokens must be a whole number")
      .min(0, "Output tokens cannot be negative")
      .max(2_000_000, "Output token limit exceeded"),

    repeatedPrefixPercentage: percentageSchema,

    batchEligiblePercentage: percentageSchema,
  })
  .strict();

/* ====================================================== */
/* AI INFERENCE SCHEMA                                    */
/* ====================================================== */

export const aiInferenceSchema = z
  .object({
    field: z.enum(WORKLOAD_FIELDS),

    reason: z.string().trim().min(1).max(500),
  })
  .strict();

/* ====================================================== */
/* SAVED WORKLOAD SCHEMA                                  */
/* ====================================================== */

export const workloadSchema = workloadInputSchema
  .extend({
    id: z.string().uuid(),

    source: z.enum(["ai", "manual"]),

    inferredFields: z.array(aiInferenceSchema).max(WORKLOAD_FIELDS.length),

    createdAt: dateSchema,

    updatedAt: dateSchema,
  })
  .strict();

/* ====================================================== */
/* AI INPUT REQUEST SCHEMA                                */
/* ====================================================== */

export const aiInputSchema = z
  .object({
    description: z
      .string()
      .trim()
      .min(20, "Please provide more details about your workload")
      .max(MAX_AI_INPUT_LENGTH, "Description exceeds the maximum length"),
  })
  .strict();

/* ====================================================== */
/* AI INTAKE RESPONSE SCHEMA                              */
/* ====================================================== */

export const aiIntakeResponseSchema = z
  .object({
    workload: workloadInputSchema.partial(),

    inferredFields: z.array(aiInferenceSchema).max(WORKLOAD_FIELDS.length),

    missingFields: z.array(z.enum(WORKLOAD_FIELDS)).max(WORKLOAD_FIELDS.length),

    warnings: z.array(z.string().max(500)).max(20),
  })
  .strict()
  .superRefine((data, ctx) => {
    const missing = new Set(data.missingFields);

    const inferred = new Set<string>();

    for (const inference of data.inferredFields) {
      if (data.workload[inference.field] === undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["inferredFields"],
          message: `Inferred field ${inference.field} has no value`,
        });
      }

      if (inferred.has(inference.field)) {
        ctx.addIssue({
          code: "custom",
          path: ["inferredFields"],
          message: "Duplicate inferred field",
        });
      }

      inferred.add(inference.field);
    }

    if (missing.size !== data.missingFields.length) {
      ctx.addIssue({
        code: "custom",
        path: ["missingFields"],
        message: "Duplicate missing field",
      });
    }

    for (const field of WORKLOAD_FIELDS) {
      const hasValue = data.workload[field] !== undefined;

      if (hasValue === missing.has(field)) {
        ctx.addIssue({
          code: "custom",
          path: ["missingFields"],
          message: `Missing-field status is inconsistent for ${field}`,
        });
      }
    }
  });

/* ====================================================== */
/* OPTIMIZATION SETTINGS SCHEMA                           */
/* ====================================================== */

export const optimizationSettingsSchema = z
  .object({
    modelSelection: z.boolean(),

    promptCaching: z.boolean(),

    batchProcessing: z.boolean(),

    smartRouting: z.boolean(),

    committedCapacity: z.boolean(),
  })
  .strict();

/* ====================================================== */
/* PERSISTED CONFIGURATION SCHEMA                         */
/* ====================================================== */

export const optimizerConfigurationSchema = z
  .object({
    version: z.literal(1),

    workloads: z.array(workloadSchema).max(MAX_WORKLOADS),

    settings: optimizationSettingsSchema,

    updatedAt: dateSchema,
  })
  .strict()
  .superRefine((data, ctx) => {
    const ids = new Set<string>();

    data.workloads.forEach((workload, index) => {
      if (ids.has(workload.id)) {
        ctx.addIssue({
          code: "custom",
          path: ["workloads", index, "id"],
          message: "Duplicate workload ID",
        });
      }

      ids.add(workload.id);
    });
  });

/* ====================================================== */
/* MODEL PRICING SCHEMA                                   */
/* ====================================================== */

export const modelPricingSchema = z
  .object({
    currency: z.literal("USD"),

    inputPerMillion: nonNegativePrice,

    outputPerMillion: nonNegativePrice,

    cachedInputPerMillion: nonNegativePrice.nullable(),

    batchInputPerMillion: nonNegativePrice.nullable(),

    batchOutputPerMillion: nonNegativePrice.nullable(),
  })
  .strict();

/* ====================================================== */
/* MODEL CATALOG SCHEMA                                   */
/* ====================================================== */

export const modelCatalogEntrySchema = z
  .object({
    id: z.string().min(1).max(200),

    provider: z.enum(PROVIDERS),

    name: z.string().min(1).max(200),

    tier: z.enum(MODEL_TIERS),

    pricing: modelPricingSchema,

    supportedTasks: z.array(z.enum(TASK_TYPES)).min(1),

    supportedQualityTiers: z.array(z.enum(QUALITY_TIERS)).min(1),

    supportsPromptCaching: z.boolean(),

    supportsBatchProcessing: z.boolean(),

    pricingSourceUrl: z.string().url(),

    qualitySourceUrl: z.string().url(),

    verifiedAt: dateSchema,
  })
  .strict();

/* ====================================================== */
/* OPTIMIZATION REQUEST SCHEMA                            */
/* ====================================================== */

export const optimizationRequestSchema = z
  .object({
    workloads: z
      .array(workloadInputSchema)
      .min(1, "Add at least one workload")
      .max(MAX_WORKLOADS),

    settings: optimizationSettingsSchema,
  })
  .strict();

/* ====================================================== */
/* INFERRED VALIDATION TYPES                              */
/* ====================================================== */

export type ValidatedWorkloadInput = z.infer<typeof workloadInputSchema>;

export type ValidatedWorkload = z.infer<typeof workloadSchema>;

export type ValidatedAIIntakeResponse = z.infer<typeof aiIntakeResponseSchema>;

export type ValidatedOptimizerConfiguration = z.infer<
  typeof optimizerConfigurationSchema
>;

export type ValidatedOptimizationRequest = z.infer<
  typeof optimizationRequestSchema
>;
