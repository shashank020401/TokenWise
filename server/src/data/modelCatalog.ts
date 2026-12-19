import type { Provider } from "../constants/providers.js";
import { MODEL_TIERS, type ModelDefinition, type ModelSnapshot, type PricingSchedule } from "../types/model.js";
import { validateCatalog } from "../utils/validateCatalog.js";
import { MODELS } from "./models/index.js";

export { CATALOG_VERSION, PRICING_VERIFIED_AT } from "./pricingSources.js";

const result = validateCatalog(MODELS);
if (result.errors.length > 0) {
  throw new Error("Invalid TokenWise model catalog:\n" + result.errors.join("\n"));
}

export const MODEL_CATALOG: readonly ModelDefinition[] = MODELS;
export const CATALOG_WARNINGS = result.warnings;

const byId = new Map(MODEL_CATALOG.map((m) => [m.id, m] as const));

export function getModelById(id: string): ModelDefinition | undefined {
  return byId.get(id);
}

export function getModelsByProvider(provider: Provider): readonly ModelDefinition[] {
  return MODEL_CATALOG.filter((model) => model.provider === provider);
}

export function getMissingModelTiers(provider: Provider) {
  const models = getModelsByProvider(provider);
  return MODEL_TIERS.filter((tier) => !models.some((model) => model.tier === tier));
}

/** Apply the correct schedule per request, not per month's total or blindly to the mean. */
export function getPricingForRequest(model: ModelDefinition, inputTokens: number): PricingSchedule {
  if (!Number.isSafeInteger(inputTokens) || inputTokens < 0) {
    throw new RangeError("inputTokens must be a nonnegative safe integer");
  }
  const long = model.pricingPolicy.longContext;
  if (long !== null && inputTokens > long.thresholdInputTokens) {
    return { pricing: long.pricing, cacheWriteRates: long.cacheWriteRates };
  }
  return { pricing: model.pricing, cacheWriteRates: model.pricingPolicy.cacheWriteRates };
}

/** Compatible flat snapshot for existing results UI. A long-context estimate should pass its schedule. */
export function toModelSnapshot(
  model: ModelDefinition,
  schedule: PricingSchedule = { pricing: model.pricing, cacheWriteRates: model.pricingPolicy.cacheWriteRates },
): ModelSnapshot {
  return {
    id: model.id,
    name: model.name,
    provider: model.provider,
    tier: model.tier,
    pricing: { ...schedule.pricing },
    pricingSourceUrl: model.pricingSourceUrl,
    qualitySourceUrl: model.qualitySourceUrl,
    verifiedAt: model.verifiedAt,
  };
}
