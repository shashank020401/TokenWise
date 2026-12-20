import {
  describe,
  expect,
  it,
} from "vitest";

import {
  calculateTokenCost,
  calculateAllocatedCost,
  validateTokenAllocation,
  roundCurrency,
  type BillableTokenAllocation,
} from "../../src/engine/costCalculator.js";

import type {
  ModelPricing,
} from "../../src/types/model.js";

/* ====================================================== */
/* DETERMINISTIC PRICING FIXTURE                          */
/* ====================================================== */

const pricing = {
  currency: "USD",

  inputPerMillion: 2,
  outputPerMillion: 8,

  cachedInputPerMillion: 0.5,

  batchInputPerMillion: 1,
  batchOutputPerMillion: 4,
} satisfies Pick<
  ModelPricing,
  | "currency"
  | "inputPerMillion"
  | "outputPerMillion"
  | "cachedInputPerMillion"
  | "batchInputPerMillion"
  | "batchOutputPerMillion"
>;

const allocation: BillableTokenAllocation = {
  standardInputTokens: 6_000_000,
  standardOutputTokens: 3_000_000,

  cachedInputTokens: 2_000_000,

  batchInputTokens: 2_000_000,
  batchOutputTokens: 2_000_000,
};

/* ====================================================== */
/* COST CALCULATOR TESTS                                  */
/* ====================================================== */

describe("TokenWise — Cost Calculator", () => {
  it("calculates standard token costs", () => {
    expect(
      calculateTokenCost(10_000_000, 2)
    ).toBe(20);

    expect(
      calculateTokenCost(5_000_000, 8)
    ).toBe(40);
  });

  it("returns zero cost for zero tokens", () => {
    expect(
      calculateTokenCost(0, null)
    ).toBe(0);
  });

  it("rejects unavailable pricing for billable tokens", () => {
    expect(() =>
      calculateTokenCost(1000, null)
    ).toThrow(RangeError);
  });

  it("rejects negative pricing", () => {
    expect(() =>
      calculateTokenCost(1000, -2)
    ).toThrow(RangeError);
  });

  it("rejects nonfinite pricing", () => {
    expect(() =>
      calculateTokenCost(1000, Infinity)
    ).toThrow(RangeError);
  });

  it("calculates each billable token category", () => {
    const result = calculateAllocatedCost(
      allocation,
      pricing
    );

    expect(result.inputCost).toBe(12);
    expect(result.outputCost).toBe(24);

    expect(result.cachedInputCost).toBe(1);

    expect(result.batchInputCost).toBe(2);
    expect(result.batchOutputCost).toBe(8);

    expect(result.subtotal).toBe(47);
    expect(result.total).toBe(47);
  });

  it("applies the committed capacity discount", () => {
    const result = calculateAllocatedCost(
      allocation,
      pricing,
      20
    );

    expect(result.subtotal).toBe(47);

    expect(
      result.committedCapacityDiscount
    ).toBe(9.4);

    expect(result.total).toBe(37.6);
  });

  it("rejects invalid committed capacity discounts", () => {
    expect(() =>
      calculateAllocatedCost(
        allocation,
        pricing,
        101
      )
    ).toThrow(RangeError);
  });

  it("conserves input and output tokens", () => {
    expect(() =>
      validateTokenAllocation(
        allocation,
        10_000_000,
        5_000_000
      )
    ).not.toThrow();
  });

  it("rejects double-counted input tokens", () => {
    expect(() =>
      validateTokenAllocation(
        {
          ...allocation,
          cachedInputTokens: 4_000_000,
        },
        10_000_000,
        5_000_000
      )
    ).toThrow("Input token allocation mismatch.");
  });

  it("rejects double-counted output tokens", () => {
    expect(() =>
      validateTokenAllocation(
        {
          ...allocation,
          batchOutputTokens: 4_000_000,
        },
        10_000_000,
        5_000_000
      )
    ).toThrow("Output token allocation mismatch.");
  });

  it("rejects unsupported cached pricing", () => {
    expect(() =>
      calculateAllocatedCost(
        allocation,
        {
          ...pricing,
          cachedInputPerMillion: null,
        }
      )
    ).toThrow(RangeError);
  });

  it("maintains monetary precision", () => {
    expect(
      roundCurrency(0.1 + 0.2)
    ).toBe(0.3);

    expect(
      roundCurrency(1.123456789)
    ).toBe(1.12345679);
  });
});