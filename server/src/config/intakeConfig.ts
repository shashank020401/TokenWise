import { env } from "./env.js";

/* ====================================================== */
/* GEMINI MODEL CONFIGURATION                             */
/* ====================================================== */

export const INTAKE_MODEL = "gemini-3.5-flash-lite";

export const INTAKE_PRICE_REVIEWED_AT = "2026-12-20";

export const INTAKE_PRICE_SOURCE =
  "https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite";

/* ====================================================== */
/* GEMINI PRICING — USD PER MILLION TOKENS                 */
/* ====================================================== */

export const GEMINI_INPUT_PER_MILLION = 0.30;

export const GEMINI_OUTPUT_PER_MILLION = 2.50;

/* ====================================================== */
/* MODEL TOKEN LIMITS                                     */
/* ====================================================== */

export const GEMINI_MAX_INPUT_TOKENS = 1_048_576;

export const GEMINI_MAX_OUTPUT_TOKENS = 65_536;

/* ====================================================== */
/* REQUEST CONFIGURATION                                  */
/* ====================================================== */

export const REQUEST_MAX_OUTPUT_TOKENS = Math.min(
  env.AI_MAX_OUTPUT_TOKENS,
  8192
);

export const INTAKE_TIMEOUT_MS = Math.min(
  env.AI_REQUEST_TIMEOUT_MS,
  15_000
);

/* ====================================================== */
/* WORKLOAD INPUT LIMITS                                  */
/* ====================================================== */

export const MAX_DESCRIPTION_CHARS = Math.min(
  env.AI_MAX_INPUT_LENGTH,
  4000
);

export const MAX_AI_WORKLOADS = 5;

export const MAX_AI_REQUESTS_PER_MONTH = 100_000_000;

export const MAX_AI_TOKENS_PER_REQUEST = 2_000_000;

export const MAX_RESPONSE_CHARS = 120_000;

/* ====================================================== */
/* DAILY AI BUDGET PROTECTION                             */
/* ====================================================== */

// All budget calculations use integer microdollars.
// $1 = 1,000,000 microdollars.
// Reserve 10% of the configured budget as a safety buffer.

export const DAILY_LIMIT_MICROS = Math.min(
  Math.floor(env.AI_DAILY_BUDGET_USD * 900_000),
  4_500_000
);

// Reserve $0.70 before contacting Gemini.

export const RESERVATION_MICROS = 700_000;

/* ====================================================== */
/* PRICING FRESHNESS                                      */
/* ====================================================== */

const REVERIFY_AFTER_DAYS = 7;

/* ====================================================== */
/* INTAKE CONFIGURATION TYPE                              */
/* ====================================================== */

export interface IntakeConfig {
  readonly enabled: boolean;
  readonly apiKey: string;
}

/* ====================================================== */
/* READ INTAKE CONFIGURATION                              */
/* ====================================================== */

export function readIntakeConfig(
  environment: NodeJS.ProcessEnv = process.env
): IntakeConfig {
  return {
    enabled: environment.AI_INTAKE_ENABLED === "true",

    apiKey: environment.GEMINI_API_KEY?.trim() ?? "",
  };
}

/* ====================================================== */
/* VALIDATE PRICING FRESHNESS                             */
/* ====================================================== */

export function isPricingFresh(
  now: Date = new Date()
): boolean {
  const checked = Date.parse(
    `${INTAKE_PRICE_REVIEWED_AT}T00:00:00Z`
  );

  const age = now.getTime() - checked;

  return (
    Number.isFinite(age) &&
    age >= 0 &&
    age < REVERIFY_AFTER_DAYS * 86_400_000
  );
}