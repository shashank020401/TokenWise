import {
  describe,
  expect,
  it,
} from "vitest";

import {
  validateTokenCount,
  validatePercentage,
  calculateTokenUsage,
  calculateAnnualTokenUsage,
  calculateRepeatedPrefixTokens,
  calculateBatchEligibleRequests,
  aggregateTokenUsage,
} from "../../src/engine/tokenCalculator.js";

/* ====================================================== */
/* TOKEN CALCULATION TESTS                                */
/* ====================================================== */

describe("TokenWise — Token Calculator", () => {
  const workload = {
    monthlyRequests: 10_000,
    inputTokens: 1000,
    outputTokens: 500,
  };

  it("calculates monthly token usage", () => {
    const result = calculateTokenUsage(workload);

    expect(result).toEqual({
      monthlyRequests: 10_000,
      monthlyInputTokens: 10_000_000,
      monthlyOutputTokens: 5_000_000,
      monthlyTotalTokens: 15_000_000,
    });
  });

  it("calculates annual token usage", () => {
    const usage = calculateTokenUsage(workload);

    expect(
      calculateAnnualTokenUsage(usage)
    ).toBe(180_000_000);
  });

  it("supports zero output tokens", () => {
    const result = calculateTokenUsage({
      ...workload,
      outputTokens: 0,
    });

    expect(result.monthlyOutputTokens).toBe(0);

    expect(result.monthlyTotalTokens).toBe(
      10_000_000
    );
  });

  it("rejects negative token counts", () => {
    expect(() =>
      validateTokenCount(-100, "Input tokens")
    ).toThrow(RangeError);
  });

  it("rejects fractional token counts", () => {
    expect(() =>
      validateTokenCount(10.5, "Input tokens")
    ).toThrow(RangeError);
  });

  it("rejects unsafe integer multiplication", () => {
    expect(() =>
      calculateTokenUsage({
        monthlyRequests: Number.MAX_SAFE_INTEGER,
        inputTokens: 2,
        outputTokens: 0,
      })
    ).toThrow(RangeError);
  });

  it("calculates repeated prefix tokens", () => {
    expect(
      calculateRepeatedPrefixTokens(
        10_000_000,
        40
      )
    ).toBe(4_000_000);
  });

  it("calculates batch eligible requests", () => {
    expect(
      calculateBatchEligibleRequests(
        10_000,
        30
      )
    ).toBe(3000);
  });

  it("rounds batch eligible requests down", () => {
    expect(
      calculateBatchEligibleRequests(101, 50)
    ).toBe(50);
  });

  it("accepts percentage boundaries", () => {
    expect(() =>
      validatePercentage(0, "Percentage")
    ).not.toThrow();

    expect(() =>
      validatePercentage(100, "Percentage")
    ).not.toThrow();
  });

  it("rejects invalid percentages", () => {
    for (const value of [-1, 101, NaN, Infinity]) {
      expect(() =>
        validatePercentage(value, "Percentage")
      ).toThrow(RangeError);
    }
  });

  it("aggregates multiple workload usages", () => {
    const first = calculateTokenUsage(workload);

    const second = calculateTokenUsage({
      monthlyRequests: 5000,
      inputTokens: 2000,
      outputTokens: 1000,
    });

    expect(
      aggregateTokenUsage([first, second])
    ).toEqual({
      monthlyRequests: 15_000,
      monthlyInputTokens: 20_000_000,
      monthlyOutputTokens: 10_000_000,
      monthlyTotalTokens: 30_000_000,
    });
  });

  it("returns zero usage for an empty collection", () => {
    expect(aggregateTokenUsage([])).toEqual({
      monthlyRequests: 0,
      monthlyInputTokens: 0,
      monthlyOutputTokens: 0,
      monthlyTotalTokens: 0,
    });
  });
});