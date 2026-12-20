import type { OptimizationStrategy } from "../constants/optimization.js";
import type { StrategyResult } from "../types/optimization.js";
import { roundCurrency } from "./costCalculator.js";

export function describeStrategy(
  strategy: OptimizationStrategy,
  enabled: boolean,
  before: number,
  after: number,
  appliedReason: string,
  skippedReason: string,
): StrategyResult {
  const monthlySavings = roundCurrency(before - after);
  if (monthlySavings < 0) throw new Error("Strategy increased monthly cost: " + strategy);
  if (!enabled && monthlySavings !== 0) throw new Error("Disabled strategy changed cost: " + strategy);
  return {
    strategy,
    status: !enabled ? "disabled" : monthlySavings > 0 ? "applied" : "skipped",
    beforeMonthlyCost: before,
    afterMonthlyCost: after,
    monthlySavings,
    reason: !enabled ? "Disabled in optimization settings." : monthlySavings > 0 ? appliedReason : skippedReason,
  };
}
