import type {
  WorkloadInput,
  TokenUsage,
} from "../types/workload.js";

import {
  ANNUAL_PROJECTION_MONTHS,
} from "../constants/optimization.js";

/* ====================================================== */
/* VALIDATION                                             */
/* ====================================================== */

export function validateTokenCount(
  value: number,
  field: string
): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(
      `${field} must be a nonnegative safe integer.`
    );
  }
}

export function validatePercentage(
  value: number,
  field: string
): void {
  if (
    !Number.isFinite(value) ||
    value < 0 ||
    value > 100
  ) {
    throw new RangeError(
      `${field} must be between 0 and 100.`
    );
  }
}

/* ====================================================== */
/* MONTHLY TOKEN CALCULATION                              */
/* ====================================================== */

export function calculateTokenUsage(
  workload: Pick<
    WorkloadInput,
    "monthlyRequests" | "inputTokens" | "outputTokens"
  >
): TokenUsage {
  validateTokenCount(
    workload.monthlyRequests,
    "Monthly requests"
  );

  validateTokenCount(
    workload.inputTokens,
    "Input tokens"
  );

  validateTokenCount(
    workload.outputTokens,
    "Output tokens"
  );

  const monthlyInputTokens =
    workload.monthlyRequests *
    workload.inputTokens;

  const monthlyOutputTokens =
    workload.monthlyRequests *
    workload.outputTokens;

  const monthlyTotalTokens =
    monthlyInputTokens +
    monthlyOutputTokens;

  validateTokenCount(
    monthlyInputTokens,
    "Monthly input tokens"
  );

  validateTokenCount(
    monthlyOutputTokens,
    "Monthly output tokens"
  );

  validateTokenCount(
    monthlyTotalTokens,
    "Monthly total tokens"
  );

  return {
    monthlyRequests: workload.monthlyRequests,
    monthlyInputTokens,
    monthlyOutputTokens,
    monthlyTotalTokens,
  };
}

/* ====================================================== */
/* ANNUAL TOKEN USAGE                                     */
/* ====================================================== */

export function calculateAnnualTokenUsage(
  usage: TokenUsage
): number {
  validateTokenCount(
    usage.monthlyTotalTokens,
    "Monthly total tokens"
  );

  const annualTokens =
    usage.monthlyTotalTokens *
    ANNUAL_PROJECTION_MONTHS;

  validateTokenCount(
    annualTokens,
    "Annual tokens"
  );

  return annualTokens;
}

/* ====================================================== */
/* REPEATED PREFIX TOKENS                                 */
/* ====================================================== */

export function calculateRepeatedPrefixTokens(
  monthlyInputTokens: number,
  repeatedPrefixPercentage: number
): number {
  validateTokenCount(
    monthlyInputTokens,
    "Monthly input tokens"
  );

  validatePercentage(
    repeatedPrefixPercentage,
    "Repeated prefix percentage"
  );

  return Math.floor(
    monthlyInputTokens *
    (repeatedPrefixPercentage / 100)
  );
}

/* ====================================================== */
/* BATCH ELIGIBLE REQUESTS                                */
/* ====================================================== */

export function calculateBatchEligibleRequests(
  monthlyRequests: number,
  batchEligiblePercentage: number
): number {
  validateTokenCount(
    monthlyRequests,
    "Monthly requests"
  );

  validatePercentage(
    batchEligiblePercentage,
    "Batch eligible percentage"
  );

  return Math.floor(
    monthlyRequests *
    (batchEligiblePercentage / 100)
  );
}

/* ====================================================== */
/* AGGREGATE TOKEN USAGE                                  */
/* ====================================================== */

export function aggregateTokenUsage(
  usages: readonly TokenUsage[]
): TokenUsage {
  const result = usages.reduce<TokenUsage>(
    (total, usage) => ({
      monthlyRequests:
        total.monthlyRequests +
        usage.monthlyRequests,

      monthlyInputTokens:
        total.monthlyInputTokens +
        usage.monthlyInputTokens,

      monthlyOutputTokens:
        total.monthlyOutputTokens +
        usage.monthlyOutputTokens,

      monthlyTotalTokens:
        total.monthlyTotalTokens +
        usage.monthlyTotalTokens,
    }),
    {
      monthlyRequests: 0,
      monthlyInputTokens: 0,
      monthlyOutputTokens: 0,
      monthlyTotalTokens: 0,
    }
  );

  for (const [field, value] of Object.entries(result)) {
    validateTokenCount(value, field);
  }

  return result;
}