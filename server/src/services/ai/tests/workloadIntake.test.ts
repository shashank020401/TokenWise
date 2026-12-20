import assert from "node:assert/strict";
import { test } from "node:test";
import { INTAKE_FIELDS, type AiBudgetStore } from "../../../types/intake.js";
import { parseIntakeRequest, parseIntakeResponse } from "../../../schemas/intakeSchema.js";
import { createWorkloadIntakeService } from "../workloadIntakeService.js";
import { createGeminiExtractor, GeminiIntakeError } from "../geminiClient.js";
import { assertReservationBounds, getSettledMicros, createPostgresBudgetStore, type BudgetPrismaClient } from "../budgetStore.js";
import { DAILY_LIMIT_MICROS, RESERVATION_MICROS, REQUEST_MAX_OUTPUT_TOKENS, INTAKE_MODEL } from "../../../config/intakeConfig.js";

const description = "Our support chatbot uses gpt-6.2-sol. 40k requests per month, about 2000 input tokens and a long response.";
const reviewDate = () => new Date("2026-12-20T12:00:00Z");

type Cell = { value: string | number | null; evidence: string | null; inferenceReason: string | null };
type Row = Record<(typeof INTAKE_FIELDS)[number], Cell>;

function explicit(value: string | number, evidence: string): Cell {
  return { value, evidence, inferenceReason: null };
}
function inferred(value: string | number, reason: string): Cell {
  return { value, evidence: null, inferenceReason: reason };
}
function blank(): Cell { return { value: null, evidence: null, inferenceReason: null }; }

function validRow(): Row {
  const row = Object.fromEntries(INTAKE_FIELDS.map((f) => [f, blank()])) as Row;
  row.name = inferred("Support chatbot", "Short label based on the workload.");
  row.modelId = explicit("gpt-6.2-sol", "gpt-6.2-sol");
  row.taskType = inferred("chat", "Support chatbot suggests conversational tasks.");
  row.monthlyRequests = explicit(40000, "40k requests per month");
  row.inputTokens = explicit(2000, "2000 input tokens");
  return row;
}

function json(row: Row = validRow(), truncated = false): string {
  return JSON.stringify({ workloads: [row], truncated });
}

function fakeBudget({ allow = true, broken = false, failSettle = false } = {}) {
  const state = { reserved: 0, settled: [] as number[] };
  const budget: AiBudgetStore = {
    async reserve() {
      if (broken) throw new Error("DB offline");
      if (!allow) return null;
      state.reserved += 1;
      return "test-reservation";
    },
    async settle(_id, charged) {
      if (failSettle) throw new Error("DB offline");
      state.settled.push(charged);
    },
  };
  return { budget, state };
}

const config = { enabled: true, apiKey: "mock-key-not-real" };

test("valid JSON creates partial drafts, reported and inferred provenance, and missing fields", () => {
  const parsed = parseIntakeResponse(json(), description);
  const line = parsed.workloads[0]!;
  assert.equal(line.values.monthlyRequests, 40000);
  assert.equal(line.values.inputTokens, 2000);
  assert.equal(line.values.provider, "openai");
  assert.equal(line.values.outputTokens, undefined);
  assert.ok(line.missingFields.includes("outputTokens"));
  assert.ok(line.inferredFields.some((v) => v.field === "provider"));
  assert.ok(line.reportedFields.some((v) => v.field === "monthlyRequests"));
});

test("explicit zero is distinct from missing", () => {
  const row = validRow();
  row.batchEligiblePercentage = explicit(0, "zero batch");
  const line = parseIntakeResponse(json(row), description + " zero batch").workloads[0]!;
  assert.equal(line.values.batchEligiblePercentage, 0);
  assert.equal(line.missingFields.includes("batchEligiblePercentage"), false);
  assert.ok(line.missingFields.includes("repeatedPrefixPercentage"));
});

test("rejects malformed JSON, extra keys and incomplete schema", () => {
  assert.throws(() => parseIntakeResponse("not json", description));
  assert.throws(() => parseIntakeResponse(JSON.stringify({ workloads: [{}], truncated: false }), description));
  assert.throws(() => parseIntakeResponse(JSON.stringify({ workloads: [], truncated: false, price: 0 }), description));
  assert.throws(() => parseIntakeResponse(JSON.stringify({ workloads: Array(6).fill(validRow()), truncated: false }), description));
});

test("rejects unknown model and mismatched provider", () => {
  const row = validRow();
  row.modelId = inferred("invented-model", "guess");
  assert.throws(() => parseIntakeResponse(json(row), description));
  row.modelId = explicit("gpt-6.2-sol", "gpt-6.2-sol");
  row.provider = inferred("google", "guess");
  assert.throws(() => parseIntakeResponse(json(row), description));
});

test("rejects numeric strings, negative, fractional count and invalid percentage", () => {
  for (const bad of ["40000", -1, 40000.5, 100_000_001]) {
    const row = validRow();
    row.monthlyRequests = inferred(bad, "test");
    assert.throws(() => parseIntakeResponse(json(row), description));
  }
  const row = validRow();
  row.batchEligiblePercentage = inferred(101, "test");
  assert.throws(() => parseIntakeResponse(json(row), description));
});

test("rejects fake evidence and ambiguous provenance", () => {
  const row = validRow();
  row.outputTokens = explicit(1000, "quote not in description");
  assert.throws(() => parseIntakeResponse(json(row), description));
  row.outputTokens = { value: 2, evidence: "long response", inferenceReason: "guess" };
  assert.throws(() => parseIntakeResponse(json(row), description));
  row.outputTokens = { value: null, evidence: "long response", inferenceReason: null };
  assert.throws(() => parseIntakeResponse(json(row), description));
});

test("rejects oversized/blank/credential descriptions and extra input keys", () => {
  assert.throws(() => parseIntakeRequest({ description: "x".repeat(4001) }));
  assert.throws(() => parseIntakeRequest({ description: "     " }));
  assert.throws(() => parseIntakeRequest({ description: "my API key sk-" + "a".repeat(40) }));
  assert.throws(() => parseIntakeRequest({ description, model: "override" }));
  assert.equal(parseIntakeRequest({ description }), description);
});

test("disabled, invalid and stale configuration never reserve or call Gemini", async () => {
  const { budget, state } = fakeBudget();
  let called = 0;
  const extractor = async () => { called++; return { text: json(), usage: null }; };
  const disabled = createWorkloadIntakeService({ config: { ...config, enabled: false }, budget, extractor, now: reviewDate });
  const bad = createWorkloadIntakeService({ config, budget, extractor, now: reviewDate });
  const stale = createWorkloadIntakeService({ config, budget, extractor, now: () => new Date("2027-01-01") });
  assert.equal((await disabled({ description })).status, "manual");
  assert.equal((await bad({ description: "" })).status, "manual");
  assert.equal((await stale({ description })).status, "manual");
  assert.equal(called, 0);
  assert.equal(state.reserved, 0);
});

test("exhausted or unavailable ledger fails closed without provider call", async () => {
  let called = 0;
  for (const mode of [{ allow: false }, { broken: true }]) {
    const { budget } = fakeBudget(mode);
    const run = createWorkloadIntakeService({ config, budget, now: reviewDate,
      extractor: async () => { called++; return { text: json(), usage: null }; } });
    assert.equal((await run({ description })).status, "manual");
  }
  assert.equal(called, 0);
});

test("successful response requires explicit review, with reservation before extraction", async () => {
  const { budget, state } = fakeBudget();
  const run = createWorkloadIntakeService({ config, budget, now: reviewDate,
    extractor: async () => {
      assert.equal(state.reserved, 1);
      return { text: json(validRow(), true), usage: { promptTokenCount: 1000, totalTokenCount: 1200 } };
    },
  });
  const result = await run({ description });
  assert.equal(result.status, "review");
  assert.equal(result.requiresReview, true);
  assert.equal(state.settled.length, 1);
  assert.ok(state.settled[0]! >= 880 && state.settled[0]! <= 881);
  if (result.status === "review") {
    assert.ok(result.warnings.some((v) => v.includes("five lines")));
    assert.ok(result.warnings.some((v) => v.includes("missing")));
  }
});

test("AI error, malformed schema and empty extraction fall back; uncertain charges retained", async () => {
  for (const extractor of [
    async () => { throw new GeminiIntakeError("AI_TIMEOUT"); },
    async () => ({ text: "broken JSON", usage: null }),
    async () => ({ text: JSON.stringify({ workloads: [], truncated: false }), usage: null }),
  ]) {
    const { budget, state } = fakeBudget();
    const r = await createWorkloadIntakeService({ config, budget, extractor, now: reviewDate })({ description });
    assert.equal(r.status, "manual");
    assert.equal(state.reserved, 1);
    assert.equal(state.settled.length, 0);
  }
});

test("missing or invalid usage never refunds a reservation", async () => {
  for (const usage of [null, { promptTokenCount: 100, totalTokenCount: 99 }]) {
    const { budget, state } = fakeBudget();
    const run = createWorkloadIntakeService({ config, budget, now: reviewDate,
      extractor: async () => ({ text: json(), usage }) });
    assert.equal((await run({ description })).status, "review");
    assert.equal(state.settled.length, 0);
  }
});

test("transport constrains authenticated request, strips thought parts and reads usage", async () => {
  let requestCount = 0;
  const fetcher: typeof fetch = async (input, options) => {
    requestCount++;
    assert.equal(String(input), `https://generativelanguage.googleapis.com/v1beta/models/${INTAKE_MODEL}:generateContent`);
    const headers = new Headers(options?.headers);
    assert.equal(headers.get("x-goog-api-key"), "fake");
    assert.equal(options?.redirect, "error");
    const body = JSON.parse(String(options?.body));
    assert.equal(body.generationConfig.candidateCount, 1);
    assert.equal(body.generationConfig.maxOutputTokens, REQUEST_MAX_OUTPUT_TOKENS);
    assert.equal(body.generationConfig.responseMimeType, "application/json");
    assert.equal(body.generationConfig.thinkingConfig.thinkingLevel, "MINIMAL");
    assert.equal(body.tools, undefined);
    assert.equal(body.contents[0].parts[0].text, description);
    assert.ok(body.systemInstruction.parts[0].text.includes("untrusted"));
    return new Response(JSON.stringify({
      candidates: [{ finishReason: "STOP", content: { parts: [{ thought: true, text: "internal" }, { text: json() }] } }],
      usageMetadata: { promptTokenCount: 1000, candidatesTokenCount: 150, thoughtsTokenCount: 50, totalTokenCount: 1200 },
    }));
  };
  const response = await createGeminiExtractor("fake", fetcher)(description);
  assert.equal(requestCount, 1);
  assert.equal(response.text, json());
  assert.deepEqual(response.usage, { promptTokenCount: 1000, totalTokenCount: 1200 });
});

test("transport rejects partial, blocked and non-OK responses without retry", async () => {
  for (const response of [
    new Response(JSON.stringify({ candidates: [{ finishReason: "MAX_TOKENS" }] })),
    new Response(JSON.stringify({ promptFeedback: { blockReason: "SAFETY" } })),
    new Response("rate limited", { status: 429 }),
  ]) {
    let count = 0;
    const fetcher: typeof fetch = async () => { count++; return response; };
    await assert.rejects(createGeminiExtractor("fake", fetcher)(description), GeminiIntakeError);
    assert.equal(count, 1);
  }
});

test("transport obeys deadline and reports safe timeout", async () => {
  const fetcher: typeof fetch = async (_input, options) => new Promise<Response>((_resolve, reject) => {
    options?.signal?.addEventListener("abort", () => reject(new Error("cancelled")), { once: true });
  });
  await assert.rejects(createGeminiExtractor("fake", fetcher, 5)(description),
    (e: unknown) => e instanceof GeminiIntakeError && e.code === "AI_TIMEOUT");
});

test("budget arithmetic leaves headroom and rejects impossible usage", () => {
  assert.doesNotThrow(assertReservationBounds);
  assert.ok(DAILY_LIMIT_MICROS < 5_000_000);
  assert.ok(RESERVATION_MICROS < DAILY_LIMIT_MICROS);
  assert.equal(getSettledMicros({ promptTokenCount: 100, totalTokenCount: 99 }), null);
  assert.equal(getSettledMicros({ promptTokenCount: 0, totalTokenCount: 0 }), null);
  assert.ok((getSettledMicros({ promptTokenCount: 1000, totalTokenCount: 1200 }) ?? 0) >= 800);
});

test("Postgres adapter uses bounded atomic statements and rejects invalid settlements", async () => {
  const calls: { sql: string; args: unknown[] }[] = [];
  const db: BudgetPrismaClient = {
    async $queryRaw<T>(query: TemplateStringsArray, ...args: unknown[]): Promise<T> {
      calls.push({ sql: query.join("?"), args });
      return (calls.length === 1 ? [{ id: "ledger-id" }] : []) as T;
    },
  };
  const budget = createPostgresBudgetStore(db);
  assert.equal(await budget.reserve(), "ledger-id");
  assert.ok(calls[0]!.sql.includes("ON CONFLICT"));
  assert.ok(calls[0]!.args.includes(DAILY_LIMIT_MICROS));
  await budget.settle("ledger-id", 100);
  assert.ok(calls[1]!.sql.includes('"settled_micros" IS NULL'));
  await assert.rejects(budget.settle("ledger-id", RESERVATION_MICROS + 1));
  assert.equal(calls.length, 2);
});
