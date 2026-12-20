import { PROVIDERS } from "../constants/providers.js";
import { TASK_TYPES, QUALITY_TIERS } from "../types/model.js";
import { MODEL_CATALOG, getModelById } from "../data/modelCatalog.js";
import type { WorkloadInput } from "../types/workload.js";
import {
  INTAKE_FIELDS, type AIWorkloadDraft, type AIInference, type IntakeField,
  type ReportedField,
} from "../types/intake.js";
import {
  MAX_DESCRIPTION_CHARS, MAX_AI_WORKLOADS, MAX_AI_REQUESTS_PER_MONTH,
  MAX_AI_TOKENS_PER_REQUEST, MAX_RESPONSE_CHARS,
} from "../config/intakeConfig.js";

export class IntakeValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IntakeValidationError";
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function fail(message: string): never {
  throw new IntakeValidationError(message);
}

function exactKeys(obj: Record<string, unknown>, keys: readonly string[], label: string): void {
  if (Object.keys(obj).length !== keys.length ||
      !keys.every((key) => Object.prototype.hasOwnProperty.call(obj, key))) {
    fail(label + " has missing or unexpected fields.");
  }
}

function nullableString(value: unknown, max: number, label: string): string | null {
  if (value === null) return null;
  if (typeof value !== "string" || value.trim().length === 0 || value.length > max) {
    fail(label + " must be null or nonempty bounded text.");
  }
  return value;
}

type ValueSpec =
  | { type: "STRING"; enum?: readonly string[]; maxLength?: number }
  | { type: "INTEGER" | "NUMBER"; minimum: number; maximum: number };

const valueSpecs: Record<IntakeField, ValueSpec> = {
  name: { type: "STRING", maxLength: 100 },
  provider: { type: "STRING", enum: PROVIDERS },
  modelId: { type: "STRING", enum: MODEL_CATALOG.map((m) => m.id) },
  taskType: { type: "STRING", enum: TASK_TYPES },
  qualityTier: { type: "STRING", enum: QUALITY_TIERS },
  monthlyRequests: { type: "INTEGER", minimum: 0, maximum: MAX_AI_REQUESTS_PER_MONTH },
  inputTokens: { type: "INTEGER", minimum: 0, maximum: MAX_AI_TOKENS_PER_REQUEST },
  outputTokens: { type: "INTEGER", minimum: 0, maximum: MAX_AI_TOKENS_PER_REQUEST },
  repeatedPrefixPercentage: { type: "NUMBER", minimum: 0, maximum: 100 },
  batchEligiblePercentage: { type: "NUMBER", minimum: 0, maximum: 100 },
};

function metadataSchema(value: ValueSpec) {
  const wireValue = value.type === "STRING"
    ? { type: value.type, ...(value.enum ? { enum: value.enum, format: "enum" } : {}),
        ...(value.maxLength !== undefined ? { maxLength: String(value.maxLength) } : {}) }
    : value;
  return {
    type: "OBJECT",
    properties: {
      value: { ...wireValue, nullable: true },
      evidence: { type: "STRING", nullable: true },
      inferenceReason: { type: "STRING", nullable: true },
    },
    required: ["value", "evidence", "inferenceReason"],
  };
}

/** REST GenerateContent response_schema (OpenAPI-style subset). Runtime checks remain authoritative. */
export const INTAKE_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    workloads: {
      type: "ARRAY",
      maxItems: String(MAX_AI_WORKLOADS),
      items: {
        type: "OBJECT",
        properties: Object.fromEntries(INTAKE_FIELDS.map((field) => [field, metadataSchema(valueSpecs[field])])),
        required: [...INTAKE_FIELDS],
      },
    },
    truncated: { type: "BOOLEAN" },
  },
  required: ["workloads", "truncated"],
};

export function parseIntakeRequest(raw: unknown): string {
  if (!isRecord(raw)) fail("Expected a description object.");
  exactKeys(raw, ["description"], "Request");
  const value = raw.description;
  if (typeof value !== "string" || value.length > MAX_DESCRIPTION_CHARS ||
      value.trim().length < 10) {
    fail("Describe the workload in 10–4000 characters.");
  }
  // Best-effort block common obvious credential forms. Not a complete DLP system.
  if (/\bAIza[\w-]{30,}\b|\bsk-(?:proj-)?[\w-]{20,}\b|-----BEGIN [A-Z ]*PRIVATE KEY-----/i.test(value)) {
    fail("Remove credentials or private keys before using AI intake.");
  }
  return value.trim();
}

function checkValue(field: IntakeField, value: unknown): string | number | null {
  if (value === null) return null;
  const spec = valueSpecs[field];
  if (spec.type === "STRING") {
    const s = nullableString(value, spec.maxLength ?? 150, field);
    if (s === null || (spec.enum && !spec.enum.includes(s))) fail(field + " is not an allowed value.");
    return s;
  }
  if (typeof value !== "number" || !Number.isFinite(value) ||
      value < spec.minimum || value > spec.maximum ||
      (spec.type === "INTEGER" && !Number.isSafeInteger(value))) {
    fail(field + " is outside the permitted numeric range.");
  }
  return value;
}

export function parseIntakeResponse(text: string, description: string): {
  readonly workloads: readonly AIWorkloadDraft[];
  readonly truncated: boolean;
} {
  if (typeof text !== "string" || text.length === 0 || text.length > MAX_RESPONSE_CHARS) {
    fail("Invalid response length.");
  }
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { fail("Response is not valid JSON."); }
  if (!isRecord(raw)) fail("Expected an extraction object.");
  exactKeys(raw, ["workloads", "truncated"], "Extraction");
  if (!Array.isArray(raw.workloads) || raw.workloads.length > MAX_AI_WORKLOADS ||
      typeof raw.truncated !== "boolean") fail("Invalid workload collection.");
  const result: AIWorkloadDraft[] = [];
  for (const row of raw.workloads) {
    if (!isRecord(row)) fail("Expected a workload object.");
    exactKeys(row, INTAKE_FIELDS, "Workload");
    const entries: [IntakeField, string | number][] = [];
    const inferredFields: AIInference[] = [];
    const reportedFields: ReportedField[] = [];
    const missingFields: IntakeField[] = [];

    for (const field of INTAKE_FIELDS) {
      const cell = row[field];
      if (!isRecord(cell)) fail(field + " must include provenance.");
      exactKeys(cell, ["value", "evidence", "inferenceReason"], field);
      const value = checkValue(field, cell.value);
      const evidence = nullableString(cell.evidence, 300, field + " evidence");
      const reason = nullableString(cell.inferenceReason, 180, field + " inference reason");

      if (value === null) {
        if (evidence !== null || reason !== null) fail(field + ": missing values cannot have provenance.");
        missingFields.push(field);
        continue;
      }
      if ((evidence === null) === (reason === null)) fail(field + ": choose exactly one provenance marker.");
      if (evidence !== null) {
        if (!description.includes(evidence)) fail(field + ": explicit evidence was not found in the description.");
        reportedFields.push({ field, evidence });
      } else if (reason !== null) {
        inferredFields.push({ field, reason });
      }
      entries.push([field, value]);
    }
    // All keys and values have already been validated against the B07 contract.
    const values = Object.fromEntries(entries) as Partial<WorkloadInput>;
    if (values.modelId !== undefined) {
      const model = getModelById(values.modelId);
      if (!model) fail("Model no longer exists in the catalog.");
      if (values.provider !== undefined && model.provider !== values.provider) {
        fail("Provider/model mismatch.");
      }
      if (values.provider === undefined) {
        values.provider = model.provider;
        inferredFields.push({ field: "provider", reason: "Provider derived from the selected catalog model." });
        const index = missingFields.indexOf("provider");
        if (index >= 0) missingFields.splice(index, 1);
      }
    }

    // Never create a fake workload when the extraction contains no actual values.
    if (entries.length > 0) result.push({ values, inferredFields, reportedFields, missingFields });
  }
  return { workloads: result, truncated: raw.truncated };
}
