import { MODEL_CATALOG, CATALOG_VERSION, PRICING_VERIFIED_AT, CATALOG_WARNINGS, toModelSnapshot } from "../../data/modelCatalog.js";
import { PROVIDER_NAMES, type Provider } from "../../constants/providers.js";
import { TASK_TYPES, QUALITY_TIERS } from "../../types/model.js";
import { QUALITY_RANK } from "../../constants/optimization.js";
import type { OptimizationRequest } from "../../types/workload.js";
import { optimizeWorkloads } from "../../engine/optimizationEngine.js";

export function listModels(provider?: Provider) {
  const models = MODEL_CATALOG.filter(model => !provider || model.provider === provider).map(model => ({
    ...toModelSnapshot(model),
    verifiedAt: new Date(model.verifiedAt).toISOString(),
    supportedTasks: [...TASK_TYPES],
    // A union across task-specific quality assessments, not a guarantee for every task.
    supportedQualityTiers: QUALITY_TIERS.filter(tier => TASK_TYPES.some(task =>
      QUALITY_RANK[model.qualityByTask[task].tier] >= QUALITY_RANK[tier] &&
      (tier !== "high" || model.tier === "flagship"))),
    supportsPromptCaching: model.pricing.cachedInputPerMillion !== null &&
      model.pricingPolicy.cacheKind !== "unverified",
    supportsBatchProcessing: model.pricing.batchInputPerMillion !== null && model.pricing.batchOutputPerMillion !== null,
  }));
  return {
    catalogVersion: CATALOG_VERSION, pricingVerifiedAt: PRICING_VERIFIED_AT,
    providerNames: PROVIDER_NAMES,
    models, warnings: CATALOG_WARNINGS,
  };
}

/** B10 preview is stateless. B11 will persist authorized private reports. */
export function previewOptimization(request: OptimizationRequest) {
  const result = optimizeWorkloads(request);
  return { status: "preview" as const, persisted: false as const, pricingVerifiedAt: PRICING_VERIFIED_AT, result };
}
