import assert from "node:assert/strict";
import { test } from "node:test";
import { optimizeWorkload, optimizeWorkloads } from "../optimizationEngine.js";
import { calculateLane } from "../laneCalculator.js";
import { resolveAssumptions } from "../assumptions.js";
import { getModelById } from "../../data/modelCatalog.js";
import type { OptimizationSettings, WorkloadInput } from "../../types/workload.js";

const off: OptimizationSettings = {
  modelSelection: false, promptCaching: false, batchProcessing: false,
  smartRouting: false, committedCapacity: false,
};

const fixture: WorkloadInput = {
  name: "Support workload", provider: "openai", modelId: "gpt-6.2-sol",
  taskType: "chat", qualityTier: "medium", monthlyRequests: 1000,
  inputTokens: 2000, outputTokens: 1000,
  repeatedPrefixPercentage: 100, batchEligiblePercentage: 50,
};

function model(id: string) {
  const m = getModelById(id);
  assert.ok(m, "Expected model in B06 catalog: " + id);
  return m!;
}

function near(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) < 1e-7, `${actual} != ${expected}`);
}

test("all strategies off: preserves exact B06 standard estimate", () => {
  const result = optimizeWorkload(fixture, off);
  near(result.currentCost.total, 14);
  near(result.optimizedCost, 14);
  assert.equal(result.savings.monthlySavings, 0);
  assert.equal(result.route, "keep");
  assert.ok(result.strategies.every((s) => s.status === "disabled"));
});

test("batch only: half of eligible workload uses real batch price", () => {
  const result = optimizeWorkload(fixture, { ...off, batchProcessing: true });
  near(result.optimizedCost, 10.5);
  assert.equal(result.lanes[0]?.batchRequests, 500);
});

test("write-priced cache accounts for provider write rate", () => {
  const result = optimizeWorkload(fixture, { ...off, promptCaching: true });
  near(result.optimizedCost, 11.16);
  const lane = result.lanes[0]!;
  assert.equal(lane.cacheHitRequests, 800);
  assert.equal(lane.cacheWriteTokens, 400_000);
  near(lane.cacheWriteCost, 1);
});

test("batch + cache: every token counted exactly once, and deltas reconcile", () => {
  const result = optimizeWorkload(fixture, { ...off, promptCaching: true, batchProcessing: true });
  const l = result.lanes[0]!;
  near(result.optimizedCost, 9.08);
  assert.equal(l.cacheHitRequests, 400);
  assert.equal(l.batchRequests, 500);
  assert.equal(l.cachedInputTokens, 800_000);
  assert.equal(l.cacheWriteTokens, 200_000);
  near(l.cacheWriteCost, 0.5);
  assert.equal(l.standardInputTokens + l.cachedInputTokens + l.cacheWriteTokens + l.batchInputTokens, 2_000_000);
  assert.equal(l.standardOutputTokens + l.batchOutputTokens, 1_000_000);
  near(result.strategies.reduce((s, x) => s + x.monthlySavings, 0), 4.92);
});

test("explicit storage fees included; an expensive cache is rejected", () => {
  const w: WorkloadInput = {
    ...fixture, provider: "google", modelId: "gemini-3.5-flash-lite", outputTokens: 0,
    batchEligiblePercentage: 0,
  };
  const config = resolveAssumptions();
  const cheap = calculateLane(w, { model: model(w.modelId), requests: 1000 }, config, false, true);
  near(cheap.cacheStorageCost, 0.4);
  near(cheap.total, 0.568);
  const expensive = calculateLane(w, { model: model(w.modelId), requests: 1000 },
    resolveAssumptions({ explicitCacheRetentionHours: 24 }), false, true);
  near(expensive.total, 0.6);
  assert.equal(expensive.cacheHitRequests, 0);
});

test("unverified batch rates are not treated as zero-cost tokens", () => {
  const result = optimizeWorkload({
    ...fixture, provider: "deepseek", modelId: "deepseek-flash",
  }, { ...off, batchProcessing: true });
  assert.equal(result.lanes[0]?.batchRequests, 0);
  near(result.savings.monthlySavings, 0);
});

test("replacement respects task quality, frontier requirement, and provider lock", () => {
  const result = optimizeWorkload(
    { ...fixture, qualityTier: "high" },
    { ...off, modelSelection: true },
    { crossProviderAllowed: false },
  );
  assert.ok(result.alternatives.every((a) =>
    a.model.provider === "openai" && a.model.tier === "flagship" && a.qualityTier === "high"));
  assert.equal(result.route, "keep"); // Same-provider flagship costs more.
});

test("routing keeps the original model for the non-easy requests", () => {
  const result = optimizeWorkload(fixture, { ...off, smartRouting: true }, { crossProviderAllowed: false });
  assert.equal(result.route, "route");
  assert.equal(result.lanes.length, 2);
  assert.equal(result.lanes[0]?.model.id, fixture.modelId);
  assert.equal(result.lanes[0]?.requests, 700);
  assert.equal(result.lanes[1]?.requests, 300);
  assert.equal(result.lanes[1]?.model.tier, "smallest");
  assert.ok(result.savings.monthlySavings > 0);
});

test("replacement and routing never stack; report chooses the cheaper scenario", () => {
  const a = optimizeWorkload(fixture, { ...off, modelSelection: true });
  const b = optimizeWorkload(fixture, { ...off, smartRouting: true });
  const both = optimizeWorkload(fixture, { ...off, modelSelection: true, smartRouting: true });
  assert.ok(both.optimizedCost <= Math.min(a.optimizedCost, b.optimizedCost) + 1e-7);
  assert.ok(both.strategies.filter((s) => ["model-selection","smart-routing"].includes(s.strategy)
    && s.status === "applied").length <= 1);
});

test("hypothetical 20% committed capacity discount only applies once", () => {
  const r = optimizeWorkload(fixture, {
    ...off, batchProcessing: true, promptCaching: true, committedCapacity: true,
  });
  near(r.optimizedCost, 7.264);
  near(r.lanes[0]!.committedCapacityDiscount, 1.816);
  near(r.strategies.reduce((sum, s) => sum + s.monthlySavings, 0), r.savings.monthlySavings);
});

test("long-context current pricing uses full replacement schedule; alternatives withheld", () => {
  const r = optimizeWorkload({
    ...fixture, provider: "anthropic", modelId: "claude-haiku-5-5",
    monthlyRequests: 1, inputTokens: 100001, outputTokens: 1000,
  }, { ...off, modelSelection: true, smartRouting: true });
  near(r.currentCost.total, 0.0525005);
  assert.equal(r.alternatives.length, 0);
  assert.equal(r.route, "keep");
});

test("zero requests never invent savings and invalid inputs are rejected", () => {
  const r = optimizeWorkload({ ...fixture, monthlyRequests: 0 }, {
    modelSelection: true, smartRouting: true, batchProcessing: true, promptCaching: true, committedCapacity: true,
  });
  assert.equal(r.optimizedCost, 0);
  assert.equal(r.savings.savingsPercentage, 0);
  assert.throws(() => optimizeWorkload({ ...fixture, repeatedPrefixPercentage: 101 }, off));
  assert.throws(() => optimizeWorkload({ ...fixture, monthlyRequests: -1 }, off));
  assert.throws(() => optimizeWorkload({ ...fixture, provider: "google" }, off));
  assert.throws(() => optimizeWorkload(fixture, off, { routingPercentage: 100 }));
  assert.throws(() => optimizeWorkloads({ workloads: [], settings: off }));
});

test("aggregate annual savings and lever contributions reconcile across workloads", () => {
  const r = optimizeWorkloads({
    workloads: [fixture, { ...fixture, name: "Second workload" }],
    settings: { ...off, batchProcessing: true, promptCaching: true },
  });
  near(r.savings.monthlySavings, 9.84);
  near(r.savings.annualSavings, 118.08);
  near(Object.values(r.contributions).reduce((s, x) => s + x, 0), r.savings.monthlySavings);
  assert.equal(r.showPricingUpdates, true);
});

test("Meterline offer is strict greater-than $1,000 in monthly savings", () => {
  const w: WorkloadInput = {
    ...fixture, inputTokens: 5000, outputTokens: 0, monthlyRequests: 500_000,
  };
  const settings = { ...off, committedCapacity: true };
  const exact = optimizeWorkloads({ workloads: [w], settings });
  near(exact.savings.monthlySavings, 1000);
  assert.equal(exact.showMeterlinePromotion, false);
  const above = optimizeWorkloads({ workloads: [{ ...w, monthlyRequests: 500001 }], settings });
  assert.equal(above.showMeterlinePromotion, true);
});

test("unprofitable cache is skipped when prefix or hit rate is insufficient", () => {
  const noSavings = optimizeWorkload({ ...fixture, repeatedPrefixPercentage: 10 }, { ...off, promptCaching: true });
  near(noSavings.savings.monthlySavings, 0);
  const zeroHit = optimizeWorkload(fixture, { ...off, promptCaching: true }, { cacheHitRatePercentage: 0 });
  near(zeroHit.savings.monthlySavings, 0);
});
