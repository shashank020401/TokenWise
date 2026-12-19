import type {
  ModelDefinition,
  ModelPricing,
} from "../types/model.js";

import type {
  WorkloadInput,
  CostBreakdown,
} from "../types/workload.js";

import {
  TOKENS_PER_MILLION,
} from "../constants/optimization.js";

import {
  getModelById,
  getPricingForRequest,
} from "../data/modelCatalog.js";

import {
  calculateTokenUsage,
  validateTokenCount,
  validatePercentage,
} from "./tokenCalculator.js";

/* ====================================================== */
/* BILLABLE TOKEN ALLOCATION                              */
/* ====================================================== */

export interface BillableTokenAllocation {
  standardInputTokens: number;
  standardOutputTokens: number;

  cachedInputTokens: number;

  batchInputTokens: number;
  batchOutputTokens: number;
}

/* ====================================================== */
/* CURRENCY PRECISION                                     */
/* ====================================================== */

export function roundCurrency(
  value: number
): number {
  if (!Number.isFinite(value)) {
    throw new RangeError("Invalid monetary value.");
  }

  return Number(value.toFixed(8));
}

/* ====================================================== */
/* TOKEN COST                                             */
/* ====================================================== */

export function calculateTokenCost(
  tokens: number,
  pricePerMillion: number | null
): number {
  validateTokenCount(tokens, "Billable tokens");

  if (tokens === 0) {
    return 0;
  }

  if (
    pricePerMillion === null ||
    !Number.isFinite(pricePerMillion) ||
    pricePerMillion < 0
  ) {
    throw new RangeError(
      "A valid pricing rate is required for billable tokens."
    );
  }

  const cost =
    (tokens / TOKENS_PER_MILLION) *
    pricePerMillion;

  if (!Number.isFinite(cost)) {
    throw new RangeError("Token cost exceeds supported range.");
  }

  return cost;
}

/* ====================================================== */
/* ALLOCATED COST CALCULATION                             */
/* ====================================================== */

export function calculateAllocatedCost(
  allocation: BillableTokenAllocation,
  pricing: ModelPricing,
  committedCapacityDiscountPercentage = 0
): CostBreakdown {
  validatePercentage(
    committedCapacityDiscountPercentage,
    "Committed capacity discount"
  );

  const inputCost = roundCurrency(
    calculateTokenCost(
      allocation.standardInputTokens,
      pricing.inputPerMillion
    )
  );

  const outputCost = roundCurrency(
    calculateTokenCost(
      allocation.standardOutputTokens,
      pricing.outputPerMillion
    )
  );

  const cachedInputCost = roundCurrency(
    calculateTokenCost(
      allocation.cachedInputTokens,
      pricing.cachedInputPerMillion
    )
  );

  const batchInputCost = roundCurrency(
    calculateTokenCost(
      allocation.batchInputTokens,
      pricing.batchInputPerMillion
    )
  );

  const batchOutputCost = roundCurrency(
    calculateTokenCost(
      allocation.batchOutputTokens,
      pricing.batchOutputPerMillion
    )
  );

  const subtotal = roundCurrency(
    inputCost +
    outputCost +
    cachedInputCost +
    batchInputCost +
    batchOutputCost
  );

  const committedCapacityDiscount = roundCurrency(
    subtotal *
    (committedCapacityDiscountPercentage / 100)
  );

  const total = roundCurrency(
    subtotal - committedCapacityDiscount
  );

  return {
    currency: "USD",

    inputCost,
    outputCost,
    cachedInputCost,
    batchInputCost,
    batchOutputCost,

    subtotal,
    committedCapacityDiscount,
    total,
  };
}

/* ====================================================== */
/* STANDARD MODEL COST                                    */
/* ====================================================== */

export function calculateModelCost(
  workload: WorkloadInput,
  model: ModelDefinition
): CostBreakdown {
  const usage = calculateTokenUsage(workload);

  const schedule = getPricingForRequest(
    model,
    workload.inputTokens
  );

  return calculateAllocatedCost(
    {
      standardInputTokens:
        usage.monthlyInputTokens,

      standardOutputTokens:
        usage.monthlyOutputTokens,

      cachedInputTokens: 0,
      batchInputTokens: 0,
      batchOutputTokens: 0,
    },
    schedule.pricing
  );
}

/* ====================================================== */
/* CURRENT WORKLOAD COST                                  */
/* ====================================================== */

export function calculateCurrentCost(
  workload: WorkloadInput
): CostBreakdown {
  const model = getModelById(workload.modelId);

  if (!model) {
    throw new Error(
      `Unknown model: ${workload.modelId}`
    );
  }

  if (model.provider !== workload.provider) {
    throw new Error(
      "Selected model does not belong to the selected provider."
    );
  }

  return calculateModelCost(workload, model);
}

/* ====================================================== */
/* ALTERNATIVE MODEL COST                                 */
/* ====================================================== */

export function calculateAlternativeCost(
  workload: WorkloadInput,
  alternativeModelId: string
): CostBreakdown {
  const model = getModelById(alternativeModelId);

  if (!model) {
    throw new Error(
      `Unknown alternative model: ${alternativeModelId}`
    );
  }

  return calculateModelCost(workload, model);
}

/* ====================================================== */
/* TOKEN CONSERVATION CHECK                               */
/* ====================================================== */

export function validateTokenAllocation(
  allocation: BillableTokenAllocation,
  expectedInputTokens: number,
  expectedOutputTokens: number
): void {
  validateTokenCount(
    expectedInputTokens,
    "Expected input tokens"
  );

  validateTokenCount(
    expectedOutputTokens,
    "Expected output tokens"
  );

  for (const [field, value] of Object.entries(allocation)) {
    validateTokenCount(value, field);
  }

  const allocatedInput =
    allocation.standardInputTokens +
    allocation.cachedInputTokens +
    allocation.batchInputTokens;

  const allocatedOutput =
    allocation.standardOutputTokens +
    allocation.batchOutputTokens;

  if (allocatedInput !== expectedInputTokens) {
    throw new Error(
      "Input token allocation mismatch."
    );
  }

  if (allocatedOutput !== expectedOutputTokens) {
    throw new Error(
      "Output token allocation mismatch."
    );
  }
}