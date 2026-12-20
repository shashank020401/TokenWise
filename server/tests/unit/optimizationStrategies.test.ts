import {
  describe,
  expect,
  it,
} from "vitest";

import {
  optimizeWorkload,
  optimizeWorkloads,
} from "../../src/engine/optimizationEngine.js";

import type {
  WorkloadInput,
  OptimizationSettings,
} from "../../src/types/workload.js";

import type {
  WorkloadOptimization,
} from "../../src/types/optimization.js";

/* ====================================================== */
/* TEST FIXTURES                                          */
/* ====================================================== */

const DISABLED: OptimizationSettings = {
  modelSelection: false,
  promptCaching: false,
  batchProcessing: false,
  smartRouting: false,
  committedCapacity: false,
};

const ENABLED: OptimizationSettings = {
  modelSelection: true,
  promptCaching: true,
  batchProcessing: true,
  smartRouting: true,
  committedCapacity: true,
};

const WORKLOAD: WorkloadInput = {
  name: "Customer Support AI",

  provider: "openai",
  modelId: "gpt-6.2-sol",

  taskType: "chat",
  qualityTier: "medium",

  monthlyRequests: 1000,

  inputTokens: 2000,
  outputTokens: 1000,

  repeatedPrefixPercentage: 100,
  batchEligiblePercentage: 50,
};

/* ====================================================== */
/* FINANCIAL INVARIANTS                                   */
/* ====================================================== */

function assertFinancialConsistency(
  result: WorkloadOptimization
): void {
  const current = result.currentCost.total;
  const optimized = result.optimizedCost;

  expect(Number.isFinite(current)).toBe(true);
  expect(Number.isFinite(optimized)).toBe(true);

  expect(current).toBeGreaterThanOrEqual(0);
  expect(optimized).toBeGreaterThanOrEqual(0);

  expect(optimized).toBeLessThanOrEqual(
    current + 0.000001
  );

  expect(
    result.savings.monthlySavings
  ).toBeCloseTo(current - optimized, 6);

  expect(
    result.savings.annualSavings
  ).toBeCloseTo(
    result.savings.monthlySavings * 12,
    6
  );

  const attributedSavings = result.strategies.reduce(
    (sum, strategy) =>
      sum + strategy.monthlySavings,
    0
  );

  expect(attributedSavings).toBeCloseTo(
    result.savings.monthlySavings,
    6
  );

  const laneCost = result.lanes.reduce(
    (sum, lane) => sum + lane.total,
    0
  );

  expect(laneCost).toBeCloseTo(
    optimized,
    6
  );
}

/* ====================================================== */
/* TOKEN CONSERVATION                                     */
/* ====================================================== */

function assertTokenConservation(
  result: WorkloadOptimization
): void {
  let inputTokens = 0;
  let outputTokens = 0;
  let requests = 0;

  for (const lane of result.lanes) {
    requests += lane.requests;

    inputTokens +=
      lane.standardInputTokens +
      lane.cachedInputTokens +
      lane.cacheWriteTokens +
      lane.batchInputTokens;

    outputTokens +=
      lane.standardOutputTokens +
      lane.batchOutputTokens;

    expect(
      lane.batchRequests + lane.cacheHitRequests
    ).toBeLessThanOrEqual(lane.requests);

    expect(lane.total).toBeGreaterThanOrEqual(0);
  }

  expect(requests).toBe(
    result.usage.monthlyRequests
  );

  expect(inputTokens).toBe(
    result.usage.monthlyInputTokens
  );

  expect(outputTokens).toBe(
    result.usage.monthlyOutputTokens
  );
}

/* ====================================================== */
/* BASELINE TESTING                                       */
/* ====================================================== */

describe("TokenWise — Baseline Optimization", () => {
  it("preserves costs when all strategies are disabled", () => {
    const result = optimizeWorkload(
      WORKLOAD,
      DISABLED
    );

    expect(result.route).toBe("keep");

    expect(result.optimizedCost).toBe(
      result.currentCost.total
    );

    expect(
      result.savings.monthlySavings
    ).toBe(0);

    expect(
      result.strategies.every(
        (strategy) =>
          strategy.status === "disabled"
      )
    ).toBe(true);
  });

  it("never recommends a more expensive final plan", () => {
    const result = optimizeWorkload(
      WORKLOAD,
      ENABLED
    );

    assertFinancialConsistency(result);
  });

  it("produces deterministic results", () => {
    const first = optimizeWorkload(
      WORKLOAD,
      ENABLED
    );

    const second = optimizeWorkload(
      WORKLOAD,
      ENABLED
    );

    expect(first).toEqual(second);
  });

  it("does not mutate the original workload", () => {
    const input = structuredClone(WORKLOAD);
    const original = structuredClone(input);

    optimizeWorkload(input, ENABLED);

    expect(input).toEqual(original);
  });
});

/* ====================================================== */
/* MODEL SELECTION                                        */
/* ====================================================== */

describe("TokenWise — Model Selection", () => {
  it("returns no more than three alternatives", () => {
    const result = optimizeWorkload(
      WORKLOAD,
      {
        ...DISABLED,
        modelSelection: true,
      }
    );

    expect(
      result.alternatives.length
    ).toBeLessThanOrEqual(3);
  });

  it("respects same-provider restrictions", () => {
    const result = optimizeWorkload(
      WORKLOAD,
      {
        ...DISABLED,
        modelSelection: true,
      },
      {
        crossProviderAllowed: false,
      }
    );

    for (const alternative of result.alternatives) {
      expect(
        alternative.model.provider
      ).toBe(WORKLOAD.provider);
    }

    for (const lane of result.lanes) {
      expect(lane.model.provider).toBe(
        WORKLOAD.provider
      );
    }
  });

  it("preserves high-quality model requirements", () => {
    const result = optimizeWorkload(
      {
        ...WORKLOAD,
        qualityTier: "high",
      },
      {
        ...DISABLED,
        modelSelection: true,
      }
    );

    for (const alternative of result.alternatives) {
      expect(
        alternative.qualityTier
      ).toBe("high");
    }
  });
});

/* ====================================================== */
/* PROMPT CACHING                                         */
/* ====================================================== */

describe("TokenWise — Prompt Caching", () => {
  it("does not cache when repeated prefix is zero", () => {
    const result = optimizeWorkload(
      {
        ...WORKLOAD,
        repeatedPrefixPercentage: 0,
      },
      {
        ...DISABLED,
        promptCaching: true,
      }
    );

    for (const lane of result.lanes) {
      expect(lane.cachedInputTokens).toBe(0);
      expect(lane.cacheHitRequests).toBe(0);
    }

    expect(
      result.savings.monthlySavings
    ).toBe(0);
  });

  it("does not cache when the assumed hit rate is zero", () => {
    const result = optimizeWorkload(
      WORKLOAD,
      {
        ...DISABLED,
        promptCaching: true,
      },
      {
        cacheHitRatePercentage: 0,
      }
    );

    expect(
      result.savings.monthlySavings
    ).toBe(0);
  });

  it("accounts for cached and written tokens", () => {
    const result = optimizeWorkload(
      WORKLOAD,
      {
        ...DISABLED,
        promptCaching: true,
      }
    );

    assertTokenConservation(result);
    assertFinancialConsistency(result);
  });
});

/* ====================================================== */
/* BATCH PROCESSING                                       */
/* ====================================================== */

describe("TokenWise — Batch Processing", () => {
  it("does not batch ineligible requests", () => {
    const result = optimizeWorkload(
      {
        ...WORKLOAD,
        batchEligiblePercentage: 0,
      },
      {
        ...DISABLED,
        batchProcessing: true,
      }
    );

    for (const lane of result.lanes) {
      expect(lane.batchRequests).toBe(0);
    }

    expect(
      result.savings.monthlySavings
    ).toBe(0);
  });

  it("never exceeds the batch eligibility limit", () => {
    const result = optimizeWorkload(
      WORKLOAD,
      {
        ...DISABLED,
        batchProcessing: true,
      }
    );

    const batchRequests = result.lanes.reduce(
      (sum, lane) =>
        sum + lane.batchRequests,
      0
    );

    expect(batchRequests).toBeLessThanOrEqual(
      Math.floor(
        WORKLOAD.monthlyRequests *
        WORKLOAD.batchEligiblePercentage / 100
      )
    );
  });

  it("preserves tokens with full batch eligibility", () => {
    const result = optimizeWorkload(
      {
        ...WORKLOAD,
        batchEligiblePercentage: 100,
      },
      {
        ...DISABLED,
        batchProcessing: true,
      }
    );

    assertTokenConservation(result);
    assertFinancialConsistency(result);
  });
});

/* ====================================================== */
/* SMART ROUTING                                          */
/* ====================================================== */

describe("TokenWise — Smart Routing", () => {
  it("conserves traffic across routing lanes", () => {
    const result = optimizeWorkload(
      WORKLOAD,
      {
        ...DISABLED,
        smartRouting: true,
      }
    );

    assertTokenConservation(result);
  });

  it("does not stack replacement and routing", () => {
    const result = optimizeWorkload(
      WORKLOAD,
      {
        ...DISABLED,
        modelSelection: true,
        smartRouting: true,
      }
    );

    const applied = result.strategies.filter(
      (strategy) =>
        strategy.status === "applied" &&
        (
          strategy.strategy === "model-selection" ||
          strategy.strategy === "smart-routing"
        )
    );

    expect(applied.length).toBeLessThanOrEqual(1);
  });

  it("keeps the original model for remaining routed traffic", () => {
    const result = optimizeWorkload(
      WORKLOAD,
      {
        ...DISABLED,
        smartRouting: true,
      },
      {
        crossProviderAllowed: false,
      }
    );

    expect(result.route).toBe("route");

    expect(result.lanes).toHaveLength(2);

    expect(result.lanes[0]?.model.id).toBe(
      WORKLOAD.modelId
    );

    expect(result.lanes[0]?.requests).toBe(700);

    expect(result.lanes[1]?.requests).toBe(300);
  });
});

/* ====================================================== */
/* COMMITTED CAPACITY                                     */
/* ====================================================== */

describe("TokenWise — Committed Capacity", () => {
  it("applies the hypothetical 20 percent discount", () => {
    const result = optimizeWorkload(
      WORKLOAD,
      {
        ...DISABLED,
        committedCapacity: true,
      }
    );

    expect(result.optimizedCost).toBeCloseTo(
      result.currentCost.total * 0.8,
      6
    );
  });

  it("does not discount cache storage fees", () => {
    const result = optimizeWorkload(
      {
        ...WORKLOAD,
        provider: "google",
        modelId: "gemini-3.5-flash-lite",
        outputTokens: 0,
        batchEligiblePercentage: 0,
      },
      {
        ...DISABLED,
        promptCaching: true,
        committedCapacity: true,
      }
    );

    for (const lane of result.lanes) {
      expect(
        lane.committedCapacityDiscount
      ).toBeCloseTo(
        (lane.subtotal - lane.cacheStorageCost) * 0.2,
        6
      );
    }
  });

  it("does not apply capacity discounts when disabled", () => {
    const result = optimizeWorkload(
      WORKLOAD,
      {
        ...ENABLED,
        committedCapacity: false,
      }
    );

    for (const lane of result.lanes) {
      expect(
        lane.committedCapacityDiscount
      ).toBe(0);
    }
  });
});

/* ====================================================== */
/* DOUBLE-COUNTING PREVENTION                             */
/* ====================================================== */

describe("TokenWise — Double Counting Prevention", () => {
  it("reconciles batch and cache savings", () => {
    const result = optimizeWorkload(
      WORKLOAD,
      {
        ...DISABLED,
        promptCaching: true,
        batchProcessing: true,
      }
    );

    assertTokenConservation(result);
    assertFinancialConsistency(result);
  });

  it("reconciles all five optimization strategies", () => {
    const result = optimizeWorkload(
      WORKLOAD,
      ENABLED
    );

    assertTokenConservation(result);
    assertFinancialConsistency(result);
  });

  it("does not attribute savings to disabled strategies", () => {
    const result = optimizeWorkload(
      WORKLOAD,
      {
        ...DISABLED,
        promptCaching: true,
      }
    );

    for (const strategy of result.strategies) {
      if (strategy.status === "disabled") {
        expect(strategy.monthlySavings).toBe(0);
      }
    }
  });

  it("reconciles every consecutive strategy cost", () => {
    const result = optimizeWorkload(
      WORKLOAD,
      ENABLED
    );

    let previousCost = result.currentCost.total;

    for (const strategy of result.strategies) {
      expect(
        strategy.beforeMonthlyCost
      ).toBeCloseTo(previousCost, 6);

      expect(
        strategy.monthlySavings
      ).toBeCloseTo(
        strategy.beforeMonthlyCost -
        strategy.afterMonthlyCost,
        6
      );

      previousCost = strategy.afterMonthlyCost;
    }

    expect(previousCost).toBeCloseTo(
      result.optimizedCost,
      6
    );
  });
});

/* ====================================================== */
/* MULTI-WORKLOAD OPTIMIZATION                            */
/* ====================================================== */

describe("TokenWise — Multi Workload Optimization", () => {
  it("aggregates multiple workload costs correctly", () => {
    const workloads: WorkloadInput[] = [
      WORKLOAD,
      {
        ...WORKLOAD,
        name: "Content Generation",
        monthlyRequests: 2500,
      },
      {
        ...WORKLOAD,
        name: "Document Processing",
        monthlyRequests: 5000,
      },
    ];

    const result = optimizeWorkloads({
      workloads,
      settings: ENABLED,
    });

    expect(result.workloads).toHaveLength(3);

    const totalCurrent = result.workloads.reduce(
      (sum, workload) =>
        sum + workload.currentCost.total,
      0
    );

    const totalOptimized = result.workloads.reduce(
      (sum, workload) =>
        sum + workload.optimizedCost,
      0
    );

    expect(
      result.savings.currentMonthlyCost
    ).toBeCloseTo(totalCurrent, 6);

    expect(
      result.savings.optimizedMonthlyCost
    ).toBeCloseTo(totalOptimized, 6);
  });

  it("reconciles aggregate strategy contributions", () => {
    const result = optimizeWorkloads({
      workloads: [
        WORKLOAD,
        {
          ...WORKLOAD,
          name: "Second workload",
          monthlyRequests: 3000,
        },
      ],
      settings: ENABLED,
    });

    const totalContributions = Object.values(
      result.contributions
    ).reduce(
      (sum, amount) => sum + amount,
      0
    );

    expect(totalContributions).toBeCloseTo(
      result.savings.monthlySavings,
      6
    );
  });

  it("rejects an empty workload collection", () => {
    expect(() =>
      optimizeWorkloads({
        workloads: [],
        settings: ENABLED,
      })
    ).toThrow();
  });
});

/* ====================================================== */
/* ALL 32 STRATEGY COMBINATIONS                           */
/* ====================================================== */

describe("TokenWise — Strategy Combination Matrix", () => {
  const keys = [
    "modelSelection",
    "promptCaching",
    "batchProcessing",
    "smartRouting",
    "committedCapacity",
  ] as const;

  const combinations = Array.from(
    { length: 32 },
    (_, mask) => ({
      mask,
      settings: Object.fromEntries(
        keys.map((key, index) => [
          key,
          Boolean(mask & (1 << index)),
        ])
      ) as unknown as OptimizationSettings,
    })
  );

  it.each(combinations)(
    "preserves financial and token invariants for combination $mask",
    ({ settings }) => {
      const result = optimizeWorkload(
        WORKLOAD,
        settings
      );

      assertFinancialConsistency(result);
      assertTokenConservation(result);
    }
  );
});