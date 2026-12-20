import { env, isProduction } from "./env.js";

/* ====================================================== */
/* PRODUCTION SECURITY VALIDATION                         */
/* ====================================================== */

export function validateProductionSecurity(): void {
  if (!isProduction) {
    return;
  }

  const errors: string[] = [];

  if (!env.SESSION_SECRET) {
    errors.push("SESSION_SECRET is required.");
  }

  if (!env.UPSTASH_REDIS_REST_URL) {
    errors.push("UPSTASH_REDIS_REST_URL is required.");
  }

  if (!env.UPSTASH_REDIS_REST_TOKEN) {
    errors.push("UPSTASH_REDIS_REST_TOKEN is required.");
  }

  if (!env.DATABASE_URL) {
    errors.push("DATABASE_URL is required.");
  }

  if (new URL(env.CLIENT_URL).protocol !== "https:") {
    errors.push("CLIENT_URL must use HTTPS.");
  }

  if (new URL(env.SERVER_URL).protocol !== "https:") {
    errors.push("SERVER_URL must use HTTPS.");
  }

  if (
    env.UPSTASH_REDIS_REST_URL &&
    new URL(env.UPSTASH_REDIS_REST_URL).protocol !== "https:"
  ) {
    errors.push("Redis REST URL must use HTTPS.");
  }

  if (env.AI_DAILY_BUDGET_USD > 5) {
    errors.push("AI daily budget cannot exceed $5.");
  }

  if (env.AI_MAX_INPUT_LENGTH > 4000) {
    errors.push("AI input cannot exceed 4000 characters.");
  }

  if (errors.length > 0) {
    throw new Error(
      `Production security validation failed:\n${errors.join("\n")}`
    );
  }
}