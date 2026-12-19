import type {
  SavingsMetrics,
} from "../types/workload.js";

import {
  ANNUAL_PROJECTION_MONTHS,
  METERLINE_PROMOTION_THRESHOLD_USD,
  LOW_SPEND_THRESHOLD_USD,
} from "../constants/optimization.js";

import {
  roundCurrency,
} from "./costCalculator.js";

/* ====================================================== */
/* OPTIMIZATION OUTCOME                                   */
/* ====================================================== */

export type OptimizationOutcome =
  | "significant-savings"
  | "moderate-savings"
  | "already-efficient"
  | "low-spend"
  | "no-savings";

/* ====================================================== */
/* VALIDATE COST                                          */
/* ====================================================== */

function validateCost(
  value: number,
  field: string
): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(
      `${field} must be a finite nonnegative number.`
    );
  }
}

/* ====================================================== */
/* CALCULATE SAVINGS                                      */
/* ====================================================== */

export function calculateSavings(
  currentMonthlyCost: number,
  optimizedMonthlyCost: number
): SavingsMetrics {
  validateCost(
    currentMonthlyCost,
    "Current monthly cost"
  );

  validateCost(
    optimizedMonthlyCost,
    "Optimized monthly cost"
  );

  const current = roundCurrency(currentMonthlyCost);

  const optimized = roundCurrency(optimizedMonthlyCost);

  const monthlySavings = roundCurrency(
    current - optimized
  );

  const annualSavings = roundCurrency(
    monthlySavings *
    ANNUAL_PROJECTION_MONTHS
  );

  const savingsPercentage =
    current > 0
      ? Number(
          ((monthlySavings / current) * 100)
            .toFixed(6)
        )
      : 0;

  return {
    currency: "USD",

    currentMonthlyCost: current,
    optimizedMonthlyCost: optimized,

    monthlySavings,
    annualSavings,
    savingsPercentage,

    currentAnnualCost: roundCurrency(
      current *
      ANNUAL_PROJECTION_MONTHS
    ),

    optimizedAnnualCost: roundCurrency(
      optimized *
      ANNUAL_PROJECTION_MONTHS
    ),
  };
}

/* ====================================================== */
/* AGGREGATE SAVINGS                                      */
/* ====================================================== */

export function aggregateSavings(
  results: readonly SavingsMetrics[]
): SavingsMetrics {
  const currentMonthlyCost = results.reduce(
    (total, result) =>
      total + result.currentMonthlyCost,
    0
  );

  const optimizedMonthlyCost = results.reduce(
    (total, result) =>
      total + result.optimizedMonthlyCost,
    0
  );

  return calculateSavings(
    currentMonthlyCost,
    optimizedMonthlyCost
  );
}

/* ====================================================== */
/* CLASSIFY OPTIMIZATION OUTCOME                          */
/* ====================================================== */

export function classifyOptimizationOutcome(
  savings: SavingsMetrics
): OptimizationOutcome {
  if (
    savings.monthlySavings >
    METERLINE_PROMOTION_THRESHOLD_USD
  ) {
    return "significant-savings";
  }

  if (savings.monthlySavings < 0) {
    return "no-savings";
  }

  if (
    savings.currentMonthlyCost <
    LOW_SPEND_THRESHOLD_USD
  ) {
    return "low-spend";
  }

  if (savings.monthlySavings === 0) {
    return "already-efficient";
  }

  return "moderate-savings";
}

/* ====================================================== */
/* RESULT MESSAGING                                       */
/* ====================================================== */

export function getResultMessaging(
  savings: SavingsMetrics
) {
  const outcome =
    classifyOptimizationOutcome(savings);

  const showMeterlinePromotion =
    savings.monthlySavings >
    METERLINE_PROMOTION_THRESHOLD_USD;

  const showPricingUpdates =
    savings.monthlySavings <
    LOW_SPEND_THRESHOLD_USD;

  const messages: Record<
    OptimizationOutcome,
    { headline: string; description: string }
  > = {
    "significant-savings": {
      headline: "Unlock significant AI savings",
      description:
        "Your workload has substantial estimated optimization potential. Explore committed capacity and smarter routing with Meterline.",
    },

    "moderate-savings": {
      headline: "Make every token count",
      description:
        "Review the estimated savings and validate the recommended changes against your workload requirements.",
    },

    "already-efficient": {
      headline: "Your workload is already efficient",
      description:
        "No additional savings were identified under the evaluated pricing and optimization assumptions.",
    },

    "low-spend": {
      headline: "Your AI spending is already low",
      description:
        "Major optimization changes may not be worthwhile at your current usage. Stay informed about future pricing changes.",
    },

    "no-savings": {
      headline: "Keep your current configuration",
      description:
        "The evaluated alternative does not reduce your current estimated costs.",
    },
  };

  return {
    outcome,
    ...messages[outcome],

    showMeterlinePromotion,
    showPricingUpdates,
    showLeadCapture: true,
  };
}