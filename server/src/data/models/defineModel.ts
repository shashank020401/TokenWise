import type {
  ModelDefinition, ModelPricing, CacheWriteRate, LongContextPricing,
  QualityTier, TaskType,
} from "../../types/model.js";
import { PRICING_SOURCES, PRICING_VERIFIED_AT } from "../pricingSources.js";
import { assessTasks } from "../modelTiers.js";

export function rates(input: number, output: number, cache: number | null = null,
  batchInput: number | null = null, batchOutput: number | null = null): ModelPricing {
  return {
    currency: "USD", inputPerMillion: input, outputPerMillion: output,
    cachedInputPerMillion: cache, batchInputPerMillion: batchInput,
    batchOutputPerMillion: batchOutput,
  };
}

type ModelInput = Pick<ModelDefinition, "id" | "name" | "provider" | "tier" | "pricing" | "qualitySourceUrl"> & {
  pricingSourceUrl?: string;
  quality: Readonly<Record<TaskType, readonly [QualityTier, string]>>;
  basis?: ModelDefinition["pricingPolicy"]["basis"];
  cacheKind?: ModelDefinition["pricingPolicy"]["cacheKind"];
  cacheWriteRates?: readonly CacheWriteRate[];
  cacheStoragePerMillionPerHour?: number;
  longContext?: LongContextPricing;
  batchSourceUrl?: string;
  notes?: readonly string[];
};

export function defineModel(input: ModelInput): ModelDefinition {
  const pricingSourceUrl = input.pricingSourceUrl ?? PRICING_SOURCES[input.provider];
  return {
    id: input.id, name: input.name, provider: input.provider, tier: input.tier,
    pricing: input.pricing, verifiedAt: PRICING_VERIFIED_AT,
    pricingSourceUrl, qualitySourceUrl: input.qualitySourceUrl,
    qualityByTask: assessTasks(input.qualitySourceUrl, input.quality),
    pricingPolicy: {
      basis: input.basis ?? "standard",
      cacheKind: input.cacheKind ?? "unverified",
      cacheWriteRates: input.cacheWriteRates ?? [],
      cacheStoragePerMillionPerHour: input.cacheStoragePerMillionPerHour ?? null,
      longContext: input.longContext ?? null,
      batchSourceUrl: input.pricing.batchInputPerMillion === null ? null : (input.batchSourceUrl ?? pricingSourceUrl),
      notes: input.notes ?? [],
    },
  };
}
