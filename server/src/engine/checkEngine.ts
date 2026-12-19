import assert from "node:assert/strict";

import {
  calculateTokenUsage,
} from "./tokenCalculator.js";

import {
  calculateAllocatedCost,
  validateTokenAllocation,
} from "./costCalculator.js";

import {
  calculateSavings,
} from "./savingsCalculator.js";

import type {
  ModelPricing,
} from "../types/model.js";

/*
 * Synthetic test prices.
 * These are not actual provider prices.
 */

const pricing: ModelPricing = {
  currency: "USD",

  inputPerMillion: 5,
  outputPerMillion: 15,

  cachedInputPerMillion: 0.5,

  batchInputPerMillion: 2.5,
  batchOutputPerMillion: 7.5,
};

const usage = calculateTokenUsage({
  monthlyRequests: 100_000,
  inputTokens: 2000,
  outputTokens: 500,
});

assert.equal(
  usage.monthlyInputTokens,
  200_000_000
);

assert.equal(
  usage.monthlyOutputTokens,
  50_000_000
);

assert.equal(
  usage.monthlyTotalTokens,
  250_000_000
);

const allocation = {
  standardInputTokens:
    usage.monthlyInputTokens,

  standardOutputTokens:
    usage.monthlyOutputTokens,

  cachedInputTokens: 0,
  batchInputTokens: 0,
  batchOutputTokens: 0,
};

validateTokenAllocation(
  allocation,
  usage.monthlyInputTokens,
  usage.monthlyOutputTokens
);

const currentCost = calculateAllocatedCost(
  allocation,
  pricing
);

const optimizedCost = calculateAllocatedCost(
  allocation,
  {
    ...pricing,
    inputPerMillion: 2,
    outputPerMillion: 6,
  }
);

const savings = calculateSavings(
  currentCost.total,
  optimizedCost.total
);

assert.equal(currentCost.total, 1750);
assert.equal(optimizedCost.total, 700);
assert.equal(savings.monthlySavings, 1050);
assert.equal(savings.annualSavings, 12600);
assert.equal(savings.savingsPercentage, 60);

console.table({
  "Monthly requests": usage.monthlyRequests,
  "Input tokens": usage.monthlyInputTokens,
  "Output tokens": usage.monthlyOutputTokens,
  "Total tokens": usage.monthlyTotalTokens,
  "Current monthly cost": `$${currentCost.total}`,
  "Optimized monthly cost": `$${optimizedCost.total}`,
  "Monthly savings": `$${savings.monthlySavings}`,
  "Annual savings": `$${savings.annualSavings}`,
  "Savings percentage": `${savings.savingsPercentage}%`,
});

console.log(
  "\nTokenWise cost engine checks passed."
);