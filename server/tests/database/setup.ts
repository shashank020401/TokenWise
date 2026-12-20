import { config } from "dotenv";

import { resolve } from "node:path";

import { afterAll } from "vitest";

/* ====================================================== */
/* ISOLATED TEST ENVIRONMENT                              */
/* ====================================================== */

const result = config({
  path: resolve(process.cwd(), ".env.test"),
  override: true,
});

if (result.error || !result.parsed) {
  throw new Error(
    "Create a dedicated .env.test file first."
  );
}

const testEnv = result.parsed;

if (
  testEnv.NODE_ENV !== "test" ||
  testEnv.RUN_DATABASE_TESTS !== "true"
) {
  throw new Error(
    "Database integration tests are not enabled."
  );
}

if (
  !testEnv.DATABASE_URL ||
  !testEnv.DIRECT_URL
) {
  throw new Error(
    "Dedicated test database URLs are required."
  );
}

/* ====================================================== */
/* EXTERNAL SERVICE PROTECTION                            */
/* ====================================================== */

process.env.NODE_ENV = "test";

process.env.AI_INTAKE_ENABLED = "false";

process.env.GEMINI_API_KEY = "";

process.env.RESEND_API_KEY = "";

process.env.UPSTASH_REDIS_REST_URL = "";

process.env.UPSTASH_REDIS_REST_TOKEN = "";

/* ====================================================== */
/* DATABASE CONNECTION                                    */
/* ====================================================== */

const { prisma } = await import(
  "../../src/config/database.js"
);

await prisma.$connect();

await prisma.$queryRaw`SELECT 1`;

afterAll(async () => {
  await prisma.$disconnect();
});