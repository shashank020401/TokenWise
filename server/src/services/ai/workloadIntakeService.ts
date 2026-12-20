import { isPricingFresh, type IntakeConfig } from "../../config/intakeConfig.js";
import { parseIntakeRequest, parseIntakeResponse } from "../../schemas/intakeSchema.js";
import type { AiBudgetStore, IntakeFallbackCode, IntakeResult } from "../../types/intake.js";
import { assertReservationBounds, getSettledMicros } from "./budgetStore.js";
import { createGeminiExtractor, GeminiIntakeError, type GeminiExtractor } from "./geminiClient.js";

export interface IntakeDependencies {
  readonly config: IntakeConfig;
  readonly budget: AiBudgetStore;
  /** Test seam. Production uses the fixed, bounded Gemini transport. */
  readonly extractor?: GeminiExtractor;
  readonly now?: () => Date;
}

const messages: Record<IntakeFallbackCode, string> = {
  INVALID_DESCRIPTION: "Enter a workload description of 10–4000 characters without API keys or private keys, or use manual configuration.",
  AI_DISABLED: "AI intake is disabled. You can still enter all workload details manually.",
  AI_UNAVAILABLE: "AI intake is temporarily unavailable. Continue using manual configuration.",
  DAILY_BUDGET_EXHAUSTED: "Today's AI intake budget has been reached. Manual configuration remains available.",
  AI_RESPONSE_INVALID: "The AI returned incomplete or invalid data. Please continue with manual configuration.",
  AI_TIMEOUT: "AI intake took too long. Continue manually or try again later.",
};

function fallback(code: IntakeFallbackCode): IntakeResult {
  return { status: "manual", requiresReview: true, code, message: messages[code] };
}

export function createWorkloadIntakeService(deps: IntakeDependencies) {
  assertReservationBounds();
  return async function extractWorkloads(raw: unknown): Promise<IntakeResult> {
    let description: string;
    try { description = parseIntakeRequest(raw); } catch { return fallback("INVALID_DESCRIPTION"); }
    if (!deps.config.enabled) return fallback("AI_DISABLED");
    if (!deps.config.apiKey.trim() || !isPricingFresh(deps.now?.() ?? new Date())) {
      return fallback("AI_UNAVAILABLE");
    }

    // If the shared database is missing or down, no provider call is made.
    let reservation: string | null;
    try { reservation = await deps.budget.reserve(); } catch { return fallback("AI_UNAVAILABLE"); }
    if (reservation === null) return fallback("DAILY_BUDGET_EXHAUSTED");

    try {
      const extractor = deps.extractor ?? createGeminiExtractor(deps.config.apiKey);
      const response = await extractor(description);
      const charged = response.usage === null ? null : getSettledMicros(response.usage);
      if (charged !== null) {
        // If settlement fails, leave the conservative reservation charged.
        try { await deps.budget.settle(reservation, charged); } catch { /* retain hold */ }
      }
      const result = parseIntakeResponse(response.text, description);
      if (result.workloads.length === 0) return fallback("AI_RESPONSE_INVALID");

      const warnings = [
        "Review every value before analyzing costs. Reported fields may be misinterpreted; inferred and missing fields need confirmation.",
      ];
      if (result.truncated) warnings.push("AI intake returns up to five lines. Add remaining workloads manually.");
      if (result.workloads.some((w) => w.missingFields.length > 0)) {
        warnings.push("Some values are missing. Enter them manually; missing is not zero.");
      }
      return { status: "review", requiresReview: true, workloads: result.workloads, warnings };
    } catch (err) {
      if (err instanceof GeminiIntakeError) return fallback(err.code);
      return fallback("AI_RESPONSE_INVALID");
    }
  };
}
