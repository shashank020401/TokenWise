import assert from "node:assert/strict";
import { test } from "node:test";
import { parseOptimizationRequest, parseProviderFilter } from "../schemas/optimizerSchema.js";
import { toClientIntake } from "../services/api/intakeAdapter.js";
import { listModels, previewOptimization } from "../services/api/previewService.js";
import { createMemoryLimiter, createRedisLimiter, LIMIT_SCRIPT } from "../services/api/requestLimiter.js";
import { AppError } from "../utils/AppError.js";
import type { IntakeResult } from "../types/intake.js";
const input = {
  workloads: [{
    name: "Support chatbot", provider: "openai", modelId: "gpt-6.2-sol",
    taskType: "chat", qualityTier: "medium", monthlyRequests: 1000,
    inputTokens: 2000, outputTokens: 1000, repeatedPrefixPercentage: 100,
    batchEligiblePercentage: 50,
  }],
  settings: { modelSelection: false, promptCaching: true, batchProcessing: true, smartRouting: false, committedCapacity: false },
};
function invalid(value: unknown) {
  assert.throws(() => parseOptimizationRequest(value), (error: unknown) =>
    error instanceof AppError && error.statusCode === 400 && error.code === "VALIDATION_ERROR");
}
test("valid confirmed workload parses and calls the real deterministic engine", () => {
  const request = parseOptimizationRequest(input);
  const preview = previewOptimization(request);
  assert.equal(preview.status, "preview");
  assert.equal(preview.persisted, false);
  assert.equal(preview.result.savings.currentMonthlyCost, 14);
  assert.equal(preview.result.savings.optimizedMonthlyCost, 9.08);
  assert.equal(preview.result.savings.monthlySavings, 4.92);
  assert.equal("reportId" in preview, false);
});
test("rejects missing, unknown and extra fields and zero workload count", () => {
  invalid(null); invalid({ ...input, extra: 1 }); invalid({ ...input, workloads: [] });
  invalid({ ...input, workloads: [{ ...input.workloads[0], id: "x" }] });
  invalid({ ...input, settings: { modelSelection: true } });
});
test("rejects wrong types, ranges, catalog models and provider mismatches", () => {
  for (const patch of [
    { monthlyRequests: "1000" }, { monthlyRequests: 0 }, { monthlyRequests: 100000001 },
    { inputTokens: -1 }, { outputTokens: 0.5 }, { batchEligiblePercentage: 101 },
    { repeatedPrefixPercentage: NaN }, { provider: "google" }, { modelId: "fake" },
    { taskType: "other" }, { qualityTier: " unknown " }, { name: "a" },
  ]) invalid({ ...input, workloads: [{ ...input.workloads[0], ...patch }] });
  invalid({ ...input, settings: { ...input.settings, modelSelection: "true" } });
});
test("bounded count and safe aggregate usage", () => {
  invalid({ ...input, workloads: Array.from({ length: 21 }, () => input.workloads[0]) });
  assert.throws(() => parseOptimizationRequest({ ...input, workloads: [input.workloads[0], input.workloads[0]] }, 1), AppError);
});
test("model list filters by provider, normalizes dates and retains source links", () => {
  assert.equal(listModels().models.length, 18);
  const list = listModels(parseProviderFilter("google"));
  assert.equal(list.models.length, 4);
  assert.ok(list.models.every(model => model.provider === "google" && model.pricingSourceUrl.startsWith("https://") && model.verifiedAt.endsWith("Z")));
  assert.throws(() => parseProviderFilter(["google"]), AppError);
  assert.throws(() => parseProviderFilter("unknown"), AppError);
});
const review: IntakeResult = {
  status: "review", requiresReview: true, warnings: ["Review every value."],
  workloads: [
    {
      values: { name: "Support", monthlyRequests: 0, inputTokens: 2000, outputTokens: 0 },
      inferredFields: [{ field: "name", reason: "Short label" }, { field: "monthlyRequests", reason: "Extracted zero" }],
      reportedFields: [], missingFields: [],
    },
    { values: { name: "Second" }, inferredFields: [], reportedFields: [], missingFields: [] },
  ],
};
test("intake adapter matches current single-workload form without inventing values", () => {
  const response = toClientIntake(review);
  assert.deepEqual(Object.keys(response), ["workload", "inferredFields", "missingFields", "warnings"]);
  assert.equal(response.workload.monthlyRequests, undefined);
  assert.equal(response.workload.outputTokens, 0);
  assert.ok(response.missingFields.includes("monthlyRequests"));
  assert.ok(!response.missingFields.includes("outputTokens"));
  assert.ok(response.inferredFields.every(item => response.workload[item.field] !== undefined));
  assert.ok(response.warnings.some(w => w.includes("first workload")));
});
test("intake fallback preserves safe error codes and HTTP status", () => {
  for (const [code, expected] of [
    ["INVALID_DESCRIPTION", 400], ["AI_DISABLED", 503], ["DAILY_BUDGET_EXHAUSTED", 429],
    ["AI_TIMEOUT", 504], ["AI_UNAVAILABLE", 503], ["AI_RESPONSE_INVALID", 503],
  ] as const) {
    assert.throws(() => toClientIntake({ status: "manual", requiresReview: true, code, message: "Manual fallback." }),
      (error: unknown) => error instanceof AppError && error.statusCode === expected && error.code === code);
  }
});
test("memory limiter allows configured count, separates scope and IP, resets on expiry", async () => {
  let now = 0;
  const limiter = createMemoryLimiter("test", () => now);
  assert.equal((await limiter.check("ai", "client-a", 2, 60)).allowed, true);
  assert.equal((await limiter.check("ai", "client-a", 2, 60)).allowed, true);
  assert.deepEqual(await limiter.check("ai", "client-a", 2, 60), { allowed: false, retryAfter: 60 });
  assert.equal((await limiter.check("api", "client-a", 2, 60)).allowed, true);
  assert.equal((await limiter.check("ai", "client-b", 2, 60)).allowed, true);
  now = 60000;
  assert.equal((await limiter.check("ai", "client-a", 2, 60)).allowed, true);
});
test("memory limiter caps state instead of evicting active counters", async () => {
  let now = 0;
  const limiter = createMemoryLimiter("test", () => now, 1);
  assert.equal((await limiter.check("ai", "a", 1, 60)).allowed, true);
  assert.equal((await limiter.check("ai", "b", 1, 60)).allowed, false);
  now = 60000;
  assert.equal((await limiter.check("ai", "b", 1, 60)).allowed, true);
});
test("shared rate limiter uses atomic script and hashed client key", async () => {
  const limiter = createRedisLimiter(async (script, keys, args) => {
    assert.equal(script, LIMIT_SCRIPT);
    assert.equal(keys.length, 1);
    assert.ok(!keys[0]?.includes("192.0.2.1"));
    assert.deepEqual(args, [5, 60]);
    return [0, 20];
  }, "test");
  assert.deepEqual(await limiter.check("ai", "192.0.2.1", 5, 60), { allowed: false, retryAfter: 20 });
});
test("shared limiter rejects bad responses, outages and timeouts instead of allowing", async () => {
  for (const result of [null, [1], [0, 0], [2, 1], [0, "20"]]) {
    await assert.rejects(createRedisLimiter(async () => result, "test").check("ai", "client", 5, 60));
  }
  await assert.rejects(createRedisLimiter(async () => { throw new Error("offline"); }, "test").check("ai", "client", 5, 60));
  await assert.rejects(createRedisLimiter(() => new Promise(() => {}), "test", 10).check("ai", "client", 5, 60));
});
