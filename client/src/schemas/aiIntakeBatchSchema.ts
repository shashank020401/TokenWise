import { z } from "zod";
import { WORKLOAD_FIELDS } from "../types/workload";
import { workloadInputSchema, aiInferenceSchema } from "./workloadSchema";

// Draft validation allows explicitly reported zero and a one-character name.
// Final validation is still enforced by workloadInputSchema in WorkloadForm.
const draftValuesSchema = workloadInputSchema.extend({
  name: z.string().trim().min(1).max(100),
  monthlyRequests: z.number().int().min(0).max(100_000_000),
  inputTokens: z.number().int().min(0).max(2_000_000),
}).partial().strict();

const fieldSchema = z.enum(WORKLOAD_FIELDS);
const draftSchema = z.object({
  values: draftValuesSchema,
  inferredFields: z.array(aiInferenceSchema).max(WORKLOAD_FIELDS.length),
  reportedFields: z.array(z.object({
    field: fieldSchema,
    evidence: z.string().min(1).max(300),
  }).strict()).max(WORKLOAD_FIELDS.length),
  missingFields: z.array(fieldSchema).max(WORKLOAD_FIELDS.length),
}).strict().superRefine((draft, ctx) => {
  const inferred = draft.inferredFields.map(item => item.field);
  const reported = draft.reportedFields.map(item => item.field);
  const missing = draft.missingFields;
  const all = [...inferred, ...reported, ...missing];
  const unique = new Set(all);
  if (all.length !== WORKLOAD_FIELDS.length || unique.size !== WORKLOAD_FIELDS.length) {
    ctx.addIssue({ code: "custom", message: "Each field must have exactly one provenance status." });
  }
  for (const field of WORKLOAD_FIELDS) {
    if ((draft.values[field] === undefined) !== missing.includes(field)) {
      ctx.addIssue({ code: "custom", path: ["values", field], message: "Value and missing status disagree." });
    }
  }
  if (Object.keys(draft.values).length === 0) {
    ctx.addIssue({ code: "custom", path: ["values"], message: "Empty workload draft." });
  }
});

export const aiIntakeBatchResponseSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("review"),
    requiresReview: z.literal(true),
    workloads: z.array(draftSchema).min(1).max(5),
    warnings: z.array(z.string().max(500)).max(20),
  }).strict(),
  z.object({
    status: z.literal("manual"),
    requiresReview: z.literal(true),
    code: z.enum(["INVALID_DESCRIPTION", "AI_DISABLED", "AI_UNAVAILABLE", "DAILY_BUDGET_EXHAUSTED", "AI_RESPONSE_INVALID", "AI_TIMEOUT"]),
    message: z.string().min(1).max(500),
  }).strict(),
]);

export type AIIntakeBatchResult = z.infer<typeof aiIntakeBatchResponseSchema>;
export type AIReviewBatch = Extract<AIIntakeBatchResult, { status: "review" }>;
export type AIWorkloadDraft = z.infer<typeof draftSchema>;
