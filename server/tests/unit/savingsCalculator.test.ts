import {
  describe,
  expect,
  it,
} from "vitest";

import {
  calculateSavings,
  aggregateSavings,
  classifyOptimizationOutcome,
  getResultMessaging,
} from "../../src/engine/savingsCalculator.js";

/* ====================================================== */
/* SAVINGS CALCULATION TESTS                              */
/* ====================================================== */

describe("TokenWise — Savings Calculator", () => {
  it("calculates monthly savings", () => {
    const result = calculateSavings(60, 37.6);

    expect(result.monthlySavings).toBe(22.4);
  });

  it("calculates annual savings", () => {
    const result = calculateSavings(60, 37.6);

    expect(result.annualSavings).toBe(268.8);
  });

  it("calculates percentage savings", () => {
    const result = calculateSavings(60, 37.6);

    expect(
      result.savingsPercentage
    ).toBeCloseTo(37.333333, 6);
  });

  it("calculates annual cost projections", () => {
    const result = calculateSavings(60, 37.6);

    expect(result.currentAnnualCost).toBe(720);

    expect(
      result.optimizedAnnualCost
    ).toBe(451.2);
  });

  it("handles zero current cost", () => {
    const result = calculateSavings(0, 0);

    expect(result.monthlySavings).toBe(0);
    expect(result.savingsPercentage).toBe(0);
  });

  it("preserves negative savings honestly", () => {
    const result = calculateSavings(100, 120);

    expect(result.monthlySavings).toBe(-20);
    expect(result.annualSavings).toBe(-240);
    expect(result.savingsPercentage).toBe(-20);
  });

  it("rejects invalid monetary inputs", () => {
    for (const value of [-1, NaN, Infinity]) {
      expect(() =>
        calculateSavings(value, 100)
      ).toThrow(RangeError);

      expect(() =>
        calculateSavings(100, value)
      ).toThrow(RangeError);
    }
  });

  it("aggregates savings using weighted costs", () => {
    const first = calculateSavings(100, 50);
    const second = calculateSavings(900, 800);

    const result = aggregateSavings([
      first,
      second,
    ]);

    expect(result.currentMonthlyCost).toBe(1000);

    expect(
      result.optimizedMonthlyCost
    ).toBe(850);

    expect(result.monthlySavings).toBe(150);
    expect(result.annualSavings).toBe(1800);
    expect(result.savingsPercentage).toBe(15);
  });

  it("identifies significant savings", () => {
    const result = calculateSavings(2500, 1000);

    expect(
      classifyOptimizationOutcome(result)
    ).toBe("significant-savings");
  });

  it("identifies moderate savings", () => {
    const result = calculateSavings(500, 300);

    expect(
      classifyOptimizationOutcome(result)
    ).toBe("moderate-savings");
  });

  it("identifies low spending", () => {
    const result = calculateSavings(40, 20);

    expect(
      classifyOptimizationOutcome(result)
    ).toBe("low-spend");
  });

  it("identifies already efficient workloads", () => {
    const result = calculateSavings(100, 100);

    expect(
      classifyOptimizationOutcome(result)
    ).toBe("already-efficient");
  });

  it("identifies unsuccessful optimization", () => {
    const result = calculateSavings(100, 120);

    expect(
      classifyOptimizationOutcome(result)
    ).toBe("no-savings");
  });

  it("shows Meterline above the savings threshold", () => {
    const result = calculateSavings(2500, 1000);

    expect(
      getResultMessaging(result)
        .showMeterlinePromotion
    ).toBe(true);
  });

  it("does not promote Meterline at exactly $1000 savings", () => {
    const result = calculateSavings(2000, 1000);

    expect(
      getResultMessaging(result)
        .showMeterlinePromotion
    ).toBe(false);
  });

  it("offers pricing updates for small savings", () => {
    const result = calculateSavings(100, 80);

    expect(
      getResultMessaging(result)
        .showPricingUpdates
    ).toBe(true);
  });

  it("returns zero savings for an empty collection", () => {
    const result = aggregateSavings([]);

    expect(result.currentMonthlyCost).toBe(0);
    expect(result.optimizedMonthlyCost).toBe(0);
    expect(result.monthlySavings).toBe(0);
  });
});