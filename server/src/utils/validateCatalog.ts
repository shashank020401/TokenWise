import { PROVIDERS } from "../constants/providers.js";
import {
  MODEL_TIERS, QUALITY_TIERS, TASK_TYPES,
  type ModelDefinition, type ModelPricing, type CacheWriteRate,
} from "../types/model.js";

export interface CatalogValidation {
  readonly errors: readonly string[];
  readonly warnings: readonly string[];
}

function validRate(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function validUrl(value: string): boolean {
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}

function checkRates(label: string, p: ModelPricing, errors: string[]): void {
  if (p.currency !== "USD") errors.push(label + ": currency must be USD");
  for (const k of ["inputPerMillion", "outputPerMillion"] as const) {
    if (!validRate(p[k])) errors.push(label + ": invalid " + k);
  }
  for (const k of ["cachedInputPerMillion", "batchInputPerMillion", "batchOutputPerMillion"] as const) {
    if (p[k] !== null && !validRate(p[k])) errors.push(label + ": invalid " + k);
  }
  if ((p.batchInputPerMillion === null) !== (p.batchOutputPerMillion === null)) {
    errors.push(label + ": both batch rates must be available or both null");
  }
  if (p.cachedInputPerMillion !== null && p.cachedInputPerMillion > p.inputPerMillion) {
    errors.push(label + ": cache-read rate exceeds base input");
  }
  if (p.batchInputPerMillion !== null && p.batchInputPerMillion > p.inputPerMillion) {
    errors.push(label + ": batch input exceeds base input");
  }
  if (p.batchOutputPerMillion !== null && p.batchOutputPerMillion > p.outputPerMillion) {
    errors.push(label + ": batch output exceeds base output");
  }
}

function checkWrites(label: string, writes: readonly CacheWriteRate[], errors: string[]): void {
  const seen = new Set<number>();
  for (const write of writes) {
    if (!Number.isSafeInteger(write.retentionMinutes) || write.retentionMinutes <= 0 || seen.has(write.retentionMinutes)) {
      errors.push(label + ": invalid or duplicate cache retention");
    }
    seen.add(write.retentionMinutes);
    if (!validRate(write.perMillion)) errors.push(label + ": invalid cache-write rate");
  }
}

/** Validate internal typed records (not arbitrary untrusted JSON). */
export function validateCatalog(models: readonly ModelDefinition[]): CatalogValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  const ids = new Set<string>();

  for (const model of models) {
    const label = model.provider + "/" + model.id;
    if (!model.name.trim() || !model.id.trim()) errors.push(label + ": missing id/name");
    if (ids.has(model.id)) errors.push(label + ": duplicate model id");
    ids.add(model.id);
    if (!PROVIDERS.includes(model.provider)) errors.push(label + ": unknown provider");
    if (!MODEL_TIERS.includes(model.tier)) errors.push(label + ": invalid model tier");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(model.verifiedAt) ||
        !Number.isFinite(Date.parse(model.verifiedAt)) ||
        new Date(model.verifiedAt).toISOString().slice(0, 10) !== model.verifiedAt) {
      errors.push(label + ": invalid verification date");
    }
    if (!validUrl(model.pricingSourceUrl) || !validUrl(model.qualitySourceUrl)) {
      errors.push(label + ": invalid source URL");
    }

    checkRates(label, model.pricing, errors);
    const policy = model.pricingPolicy;
    checkWrites(label, policy.cacheWriteRates, errors);
    if (policy.cacheKind === "write-priced" && policy.cacheWriteRates.length === 0) {
      errors.push(label + ": missing cache-write rates");
    }
    if (policy.cacheKind === "storage-priced" && !validRate(policy.cacheStoragePerMillionPerHour)) {
      errors.push(label + ": missing cache-storage rate");
    }
    if (policy.cacheStoragePerMillionPerHour !== null && !validRate(policy.cacheStoragePerMillionPerHour)) {
      errors.push(label + ": invalid cache-storage rate");
    }
    if (policy.batchSourceUrl !== null && !validUrl(policy.batchSourceUrl)) {
      errors.push(label + ": invalid batch source");
    }
    if (model.pricing.batchInputPerMillion !== null && policy.batchSourceUrl === null) {
      errors.push(label + ": missing batch source");
    }
    if (policy.longContext !== null) {
      const l = policy.longContext;
      if (!Number.isSafeInteger(l.thresholdInputTokens) || l.thresholdInputTokens <= 0) {
        errors.push(label + ": invalid long-context threshold");
      }
      checkRates(label + " long", l.pricing, errors);
      checkWrites(label + " long", l.cacheWriteRates, errors);
      if (policy.cacheKind === "write-priced" && l.cacheWriteRates.length === 0) {
        errors.push(label + ": missing long-context cache writes");
      }
    }
    for (const task of TASK_TYPES) {
      const q = model.qualityByTask[task];
      if (!q || !QUALITY_TIERS.includes(q.tier) || !q.rationale.trim() || !validUrl(q.sourceUrl)) {
        errors.push(label + ": invalid quality assessment for " + task);
      }
    }
  }

  for (const provider of PROVIDERS) {
    const entries = models.filter((m) => m.provider === provider);
    if (entries.length === 0) errors.push(provider + ": no catalog models");
    for (const tier of MODEL_TIERS) {
      if (!entries.some((m) => m.tier === tier)) {
        warnings.push(provider + ": no verified " + tier + " model in the selected catalog");
      }
    }
  }
  return { errors, warnings };
}
