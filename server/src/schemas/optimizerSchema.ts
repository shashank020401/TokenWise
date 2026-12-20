import { PROVIDERS } from "../constants/providers.js";
import { MAX_WORKLOADS } from "../constants/optimization.js";
import { TASK_TYPES, QUALITY_TIERS } from "../types/model.js";
import type { OptimizationRequest, OptimizationSettings, WorkloadInput } from "../types/workload.js";
import { getModelById } from "../data/modelCatalog.js";
import { AppError } from "../utils/AppError.js";
import { INTAKE_FIELDS } from "../types/intake.js";
import { MAX_AI_REQUESTS_PER_MONTH, MAX_AI_TOKENS_PER_REQUEST } from "../config/intakeConfig.js";

const SETTINGS = ["modelSelection", "promptCaching", "batchProcessing", "smartRouting", "committedCapacity"] as const;

function fail(path: string, reason: string): never {
  throw new AppError("Request validation failed.", {
    statusCode: 400, code: "VALIDATION_ERROR", details: { [path]: [reason] },
  });
}
function record(value: unknown, keys: readonly string[], path: string): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) fail(path, "Expected an object.");
  const obj = value as Record<string, unknown>;
  if (Object.keys(obj).length !== keys.length || !keys.every(k => Object.hasOwn(obj, k))) {
    fail(path, "Missing or unexpected fields.");
  }
  return obj;
}
function text(value: unknown, min: number, max: number, path: string): string {
  if (typeof value !== "string" || value.trim().length < min || value.trim().length > max) {
    fail(path, `Expected text of ${min}–${max} characters.`);
  }
  return value.trim();
}
function choice<T extends string>(value: unknown, values: readonly T[], path: string): T {
  if (typeof value !== "string" || !values.some(v => v === value)) fail(path, "Unsupported value.");
  return value as T;
}
function number(value: unknown, min: number, max: number, integer: boolean, path: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max ||
      (integer && !Number.isSafeInteger(value))) fail(path, `Expected ${integer ? "an integer" : "a number"} from ${min} to ${max}.`);
  return value;
}

export function parseOptimizationRequest(body: unknown, maxWorkloads = MAX_WORKLOADS): OptimizationRequest {
  const raw = record(body, ["workloads", "settings"], "root");
  if (!Array.isArray(raw.workloads) || raw.workloads.length < 1 ||
      raw.workloads.length > Math.min(MAX_WORKLOADS, maxWorkloads)) {
    fail("workloads", `Provide between 1 and ${Math.min(MAX_WORKLOADS, maxWorkloads)} workloads.`);
  }
  const workloads: WorkloadInput[] = raw.workloads.map((value: unknown, index: number) => {
    const path = `workloads.${index}`;
    const row = record(value, INTAKE_FIELDS, path);
    const provider = choice(row.provider, PROVIDERS, path + ".provider");
    const modelId = text(row.modelId, 1, 200, path + ".modelId");
    const model = getModelById(modelId);
    if (!model || model.provider !== provider) fail(path + ".modelId", "Select an existing model for the chosen provider.");
    return {
      name: text(row.name, 2, 100, path + ".name"),
      provider, modelId,
      taskType: choice(row.taskType, TASK_TYPES, path + ".taskType"),
      qualityTier: choice(row.qualityTier, QUALITY_TIERS, path + ".qualityTier"),
      monthlyRequests: number(row.monthlyRequests, 1, MAX_AI_REQUESTS_PER_MONTH, true, path + ".monthlyRequests"),
      inputTokens: number(row.inputTokens, 1, MAX_AI_TOKENS_PER_REQUEST, true, path + ".inputTokens"),
      outputTokens: number(row.outputTokens, 0, MAX_AI_TOKENS_PER_REQUEST, true, path + ".outputTokens"),
      repeatedPrefixPercentage: number(row.repeatedPrefixPercentage, 0, 100, false, path + ".repeatedPrefixPercentage"),
      batchEligiblePercentage: number(row.batchEligiblePercentage, 0, 100, false, path + ".batchEligiblePercentage"),
    };
  });
  const settings = record(raw.settings, SETTINGS, "settings");
  const entries = SETTINGS.map(key => {
    const value = settings[key];
    if (typeof value !== "boolean") fail("settings." + key, "Expected a boolean.");
    return [key, value] as const;
  });
  const aggregate = workloads.reduce((sum, w) => sum + w.monthlyRequests * (w.inputTokens + w.outputTokens), 0);
  if (!Number.isSafeInteger(aggregate)) fail("workloads", "Aggregate token usage exceeds the safe integer range.");
  return { workloads, settings: Object.fromEntries(entries) as unknown as OptimizationSettings };
}

export function parseProviderFilter(value: unknown) {
  return value === undefined ? undefined : choice(value, PROVIDERS, "provider");
}
