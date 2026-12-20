export const INTAKE_MODEL = "gemini-3.5-flash-lite";
export const INTAKE_PRICE_REVIEWED_AT = "2026-12-20";
export const INTAKE_PRICE_SOURCE = "https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite";

// Freeze one model and one standard text-only request. Rates are USD/1M tokens.
export const GEMINI_INPUT_PER_MILLION = 0.30;
export const GEMINI_OUTPUT_PER_MILLION = 2.50;
export const GEMINI_MAX_INPUT_TOKENS = 1_048_576;
export const GEMINI_MAX_OUTPUT_TOKENS = 65_536;
export const REQUEST_MAX_OUTPUT_TOKENS = 8192;
export const INTAKE_TIMEOUT_MS = 15_000;

export const MAX_DESCRIPTION_CHARS = 4000;
export const MAX_AI_WORKLOADS = 5;
export const MAX_AI_REQUESTS_PER_MONTH = 100_000_000;
export const MAX_AI_TOKENS_PER_REQUEST = 2_000_000;
export const MAX_RESPONSE_CHARS = 120_000;

// Integer microdollars: reserve $0.70 before each call, even though a short
// extraction typically costs much less. Full model bounds + extra output headroom.
export const DAILY_LIMIT_MICROS = 4_500_000; // leaves $0.50 below assignment ceiling
export const RESERVATION_MICROS = 700_000;
const REVERIFY_AFTER_DAYS = 7;

export interface IntakeConfig {
  readonly enabled: boolean;
  readonly apiKey: string;
}

export function readIntakeConfig(env: NodeJS.ProcessEnv = process.env): IntakeConfig {
  return {
    enabled: env.AI_INTAKE_ENABLED === "true",
    apiKey: env.GEMINI_API_KEY?.trim() ?? "",
  };
}

/** Fail closed if the checked tariff/model limits are stale or date is invalid. */
export function isPricingFresh(now: Date = new Date()): boolean {
  const checked = Date.parse(INTAKE_PRICE_REVIEWED_AT + "T00:00:00Z");
  const age = now.getTime() - checked;
  return Number.isFinite(age) && age >= 0 && age < REVERIFY_AFTER_DAYS * 86_400_000;
}
