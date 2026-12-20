import { COMMITTED_CAPACITY_DISCOUNT_PERCENTAGE } from "../../constants/optimization.js";
import { roundCurrency } from "../costCalculator.js";

export function calculateCommittedCapacityDiscount(
  remainingMonthlyCost: number,
  cacheStorageCost: number,
  enabled: boolean,
): number {
  if (!Number.isFinite(remainingMonthlyCost) || !Number.isFinite(cacheStorageCost) ||
      remainingMonthlyCost < 0 || cacheStorageCost < 0 || cacheStorageCost > remainingMonthlyCost) {
    throw new RangeError("Invalid remaining bill or cache storage cost.");
  }
  // Assignment's fictional 20% scenario. Do not discount non-token storage fees.
  return enabled ? roundCurrency(
    (remainingMonthlyCost - cacheStorageCost) * COMMITTED_CAPACITY_DISCOUNT_PERCENTAGE / 100,
  ) : 0;
}
