import { AppError } from "../../utils/AppError.js";
import { INTAKE_FIELDS, type AIInference, type IntakeField, type IntakeResult } from "../../types/intake.js";
import type { WorkloadInput } from "../../types/workload.js";

export interface ClientIntakeResult {
  workload: Partial<WorkloadInput>;
  inferredFields: AIInference[];
  missingFields: IntakeField[];
  warnings: string[];
}

/** Existing client schema accepts one draft only. Extra lines must be added manually. */
export function toClientIntake(result: IntakeResult): ClientIntakeResult {
  if (result.status === "manual") {
    const status = result.code === "INVALID_DESCRIPTION" ? 400 :
      result.code === "DAILY_BUDGET_EXHAUSTED" ? 429 :
      result.code === "AI_TIMEOUT" ? 504 : 503;
    throw new AppError(result.message, {
      statusCode: status, code: result.code, retryable: result.code === "AI_TIMEOUT" || result.code === "AI_UNAVAILABLE",
    });
  }
  const first = result.workloads[0];
  if (!first) throw AppError.serviceUnavailable("No workload was extracted. Configure manually.");
  const workload = { ...first.values };
  const warnings = [...result.warnings];
  if (result.workloads.length > 1) warnings.push("Only the first workload is returned to this interface. Add other workloads separately.");
  // B09 can preserve explicit zero, but the current form requires positive input and request volume.
  // Never invent a positive value or silently convert zero to a usable value.
  for (const field of ["monthlyRequests", "inputTokens"] as const) {
    if (workload[field] === 0) {
      delete workload[field];
      warnings.push(`The description stated zero for ${field}; this form requires a positive value. Review manually.`);
    }
  }
  if (workload.name !== undefined) {
    workload.name = workload.name.trim();
    if (workload.name.length < 2) {
      delete workload.name;
      warnings.push("The extracted name is too short. Enter a name manually.");
    }
  }
  return {
    workload,
    inferredFields: first.inferredFields.filter(item => workload[item.field] !== undefined).map(item => ({ ...item })),
    missingFields: INTAKE_FIELDS.filter(field => workload[field] === undefined),
    warnings,
  };
}
