import type { WorkloadInput } from "./workload.js";

export const INTAKE_FIELDS = [
  "name", "provider", "modelId", "taskType", "qualityTier", "monthlyRequests",
  "inputTokens", "outputTokens", "repeatedPrefixPercentage", "batchEligiblePercentage",
] as const satisfies readonly (keyof WorkloadInput)[];

export type IntakeField = (typeof INTAKE_FIELDS)[number];

export interface AIInference {
  readonly field: IntakeField;
  readonly reason: string;
}

export interface ReportedField {
  readonly field: IntakeField;
  /** Exact quote found in the original description, not proof of correctness. */
  readonly evidence: string;
}

export interface AIWorkloadDraft {
  readonly values: Partial<WorkloadInput>;
  readonly inferredFields: readonly AIInference[];
  readonly reportedFields: readonly ReportedField[];
  readonly missingFields: readonly IntakeField[];
}

export type IntakeFallbackCode =
  | "INVALID_DESCRIPTION" | "AI_DISABLED" | "AI_UNAVAILABLE"
  | "DAILY_BUDGET_EXHAUSTED" | "AI_RESPONSE_INVALID" | "AI_TIMEOUT";

export type IntakeResult =
  | {
      readonly status: "review";
      readonly requiresReview: true;
      readonly workloads: readonly AIWorkloadDraft[];
      readonly warnings: readonly string[];
    }
  | {
      readonly status: "manual";
      readonly requiresReview: true;
      readonly code: IntakeFallbackCode;
      readonly message: string;
    };

export interface GeminiUsage {
  readonly promptTokenCount: number;
  readonly totalTokenCount: number;
}

/** Implementations must atomically reserve across all replicas and retain uncertain charges. */
export interface AiBudgetStore {
  reserve(): Promise<string | null>;
  settle(reservationId: string, chargedMicros: number): Promise<void>;
}
