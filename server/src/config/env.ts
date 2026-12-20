import "dotenv/config";
import { z } from "zod";

/* ====================================================== */
/* ENVIRONMENT HELPERS                                    */
/* ====================================================== */

const optionalString = z.preprocess(
  (value) => value === "" ? undefined : value,
  z.string().min(1).optional()
);

const optionalUrl = z.preprocess(
  (value) => value === "" ? undefined : value,
  z.url().optional()
);

/* ====================================================== */
/* ENVIRONMENT SCHEMA                                     */
/* ====================================================== */

const envSchema = z.object({
  /* Application */

  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(5000),

  APP_NAME: z.string().default("TokenWise"),

  APP_VERSION: z.string().default("1.0.0"),

  /* Application URLs */

  CLIENT_URL: z.url().default("http://localhost:5173"),

  SERVER_URL: z.url().default("http://localhost:5000"),

  /* Database */

  DATABASE_URL: optionalString,

  DIRECT_URL: optionalString,

  /* Google Gemini */

  GEMINI_API_KEY: optionalString,

  GEMINI_MODEL: optionalString,

  AI_DAILY_BUDGET_USD: z.coerce
    .number()
    .positive()
    .max(5)
    .default(5),

  AI_MAX_INPUT_LENGTH: z.coerce
    .number()
    .int()
    .positive()
    .max(4000)
    .default(4000),

  AI_MAX_OUTPUT_TOKENS: z.coerce
    .number()
    .int()
    .positive()
    .default(2048),

  AI_REQUEST_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(20000),

  /* Upstash Redis */

  UPSTASH_REDIS_REST_URL: optionalUrl,

  UPSTASH_REDIS_REST_TOKEN: optionalString,

  /* Resend */

  RESEND_API_KEY: optionalString,

  EMAIL_FROM: optionalString,

  EMAIL_REPLY_TO: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.email().optional()
  ),

  EMAIL_TEST_RECIPIENT: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.email().optional()
  ),

  /* Security */

  SESSION_SECRET: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.string().min(32).optional()
  ),

  TRUST_PROXY: z.coerce
    .number()
    .int()
    .min(0)
    .default(0),

  REQUEST_BODY_LIMIT: z
    .string()
    .regex(/^\d+(b|kb|mb)$/i)
    .default("64kb"),

  /* Rate Limiting */

  RATE_LIMIT_WINDOW_SECONDS: z.coerce
    .number()
    .int()
    .positive()
    .default(60),

  RATE_LIMIT_MAX_REQUESTS: z.coerce
    .number()
    .int()
    .positive()
    .default(60),

  AI_RATE_LIMIT_WINDOW_SECONDS: z.coerce
    .number()
    .int()
    .positive()
    .default(60),

  AI_RATE_LIMIT_MAX_REQUESTS: z.coerce
    .number()
    .int()
    .positive()
    .default(5),

  LEAD_RATE_LIMIT_WINDOW_SECONDS: z.coerce
    .number()
    .int()
    .positive()
    .default(3600),

  LEAD_RATE_LIMIT_MAX_REQUESTS: z.coerce
    .number()
    .int()
    .positive()
    .default(5),

  /* Optimization Engine */

  MAX_WORKLOADS: z.coerce
    .number()
    .int()
    .min(1)
    .max(20)
    .default(20),

  COMMITTED_CAPACITY_DISCOUNT_PERCENTAGE: z.coerce
    .number()
    .refine((value) => value === 20, {
      message: "Committed capacity discount must be 20%.",
    })
    .default(20),

  ANNUAL_PROJECTION_MONTHS: z.coerce
    .number()
    .refine((value) => value === 12, {
      message: "Annual projection must use 12 months.",
    })
    .default(12),

  METERLINE_PROMOTION_THRESHOLD_USD: z.coerce
    .number()
    .positive()
    .default(1000),

  LOW_SPEND_THRESHOLD_USD: z.coerce
    .number()
    .nonnegative()
    .default(50),

  /* Logging */

  LOG_LEVEL: z
    .enum([
      "fatal",
      "error",
      "warn",
      "info",
      "debug",
      "trace",
      "silent",
    ])
    .default("info"),
});

/* ====================================================== */
/* VALIDATE ENVIRONMENT                                   */
/* ====================================================== */

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error(
    "Invalid TokenWise environment configuration:"
  );

  for (const issue of parsedEnv.error.issues) {
    console.error(
      `- ${issue.path.join(".")}: ${issue.message}`
    );
  }

  throw new Error("Environment validation failed.");
}

/* ====================================================== */
/* EXPORTS                                                */
/* ====================================================== */

export const env = Object.freeze(parsedEnv.data);

export const isDevelopment =
  env.NODE_ENV === "development";

export const isProduction =
  env.NODE_ENV === "production";

export const isTest =
  env.NODE_ENV === "test";

export type Environment = z.infer<typeof envSchema>;