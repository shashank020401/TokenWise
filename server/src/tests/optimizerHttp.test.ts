// Run locally with the project's Express and supertest dependencies.
import express from "express";
import supertest from "supertest";
import assert from "node:assert/strict";
import { test } from "node:test";
import { createOptimizerControllers } from "../controllers/optimizerController.js";
import { rateLimit, requireJson } from "../middlewares/optimizerRateLimit.js";
import { getModels } from "../controllers/modelController.js";
import errorHandler from "../middlewares/errorHandler.js";
import { createMemoryLimiter } from "../services/api/requestLimiter.js";
import type { IntakeResult } from "../types/intake.js";

const payload = {
  workloads: [{ name: "Support workload", provider: "openai", modelId: "gpt-6.2-sol",
    taskType: "chat", qualityTier: "medium", monthlyRequests: 1000,
    inputTokens: 2000, outputTokens: 1000, repeatedPrefixPercentage: 100, batchEligiblePercentage: 50 }],
  settings: { modelSelection: false, promptCaching: true, batchProcessing: true, smartRouting: false, committedCapacity: false },
};
const draft: IntakeResult = { status: "review", requiresReview: true, warnings: ["Review this draft."],
  workloads: [{ values: { name: "Support" }, inferredFields: [], reportedFields: [], missingFields: [] }] };

function appFixture(extract: (raw: unknown) => Promise<IntakeResult> = async () => draft) {
  const app = express();
  app.use(express.json({ limit: "64kb", strict: true }));
  const controllers = createOptimizerControllers(extract, 20);
  const limiter = createMemoryLimiter("test");
  app.get("/api/models", getModels);
  app.post("/api/optimizer/intake", requireJson, rateLimit(limiter, "intake", 1, 60), controllers.intake);
  app.post("/api/optimizer/preview", requireJson, controllers.preview);
  app.use(errorHandler);
  return supertest(app);
}

test("HTTP preview returns deterministic savings without a report ID", async () => {
  const res = await appFixture().post("/api/optimizer/preview").send(payload).expect(200);
  assert.equal(res.body.result.savings.monthlySavings, 4.92);
  assert.equal(res.body.persisted, false);
  assert.equal(res.headers["cache-control"], "no-store");
});
test("HTTP intake matches existing client shape and second call is rate limited", async () => {
  let calls = 0;
  const api = appFixture(async () => { calls++; return draft; });
  const res = await api.post("/api/optimizer/intake").send({ description: "Support chatbot with monthly volume" }).expect(200);
  assert.deepEqual(Object.keys(res.body), ["workload", "inferredFields", "missingFields", "warnings"]);
  const denied = await api.post("/api/optimizer/intake").send({ description: "Support chatbot with monthly volume" }).expect(429);
  assert.ok(Number(denied.headers["retry-after"]) > 0);
  assert.equal(calls, 1);
});
test("HTTP validation, JSON errors and media type use appropriate status codes", async () => {
  const api = appFixture();
  await api.post("/api/optimizer/preview").send({}).expect(400);
  await api.post("/api/optimizer/preview").set("Content-Type", "application/json").send("{").expect(400);
  await api.post("/api/optimizer/preview").set("Content-Type", "text/plain").send("abc").expect(415);
  await api.post("/api/optimizer/preview").set("Content-Type", "application/json").send(JSON.stringify({ x: "a".repeat(70000) })).expect(413);
});
test("HTTP fallback and catalog filter preserve existing error conventions", async () => {
  const api = appFixture(async () => ({ status: "manual", requiresReview: true, code: "AI_DISABLED", message: "Manual configuration is available." }));
  const res = await api.post("/api/optimizer/intake").send({ description: "Support chatbot with monthly volume" }).expect(503);
  assert.equal(res.body.code, "AI_DISABLED");
  assert.equal(res.body.success, false);
  const models = await api.get("/api/models?provider=google").expect(200);
  assert.ok(models.body.models.every((m: { provider: string }) => m.provider === "google"));
  await api.get("/api/models?provider=unknown").expect(400);
});
