import {
  describe,
  expect,
  it,
} from "vitest";
import { test } from "vitest";
import {
  workloadInputSchema,
  optimizationSettingsSchema,
  optimizationRequestSchema,
  aiInputSchema,
  aiIntakeResponseSchema,
  modelPricingSchema,
  MAX_WORKLOADS,
  MAX_AI_INPUT_LENGTH,
} from "../../../contracts/schemas/workloadSchema.js";

import {
  WORKLOAD_FIELDS,
} from "../../../contracts/types/workload.js";

/* ====================================================== */
/* FIXTURES                                               */
/* ====================================================== */

const WORKLOAD = {
  name: "Customer Support AI",

  provider: "openai",
  modelId: "gpt-6.2-sol",

  taskType: "chat",
  qualityTier: "medium",

  monthlyRequests: 10_000,

  inputTokens: 1000,
  outputTokens: 500,

  repeatedPrefixPercentage: 40,
  batchEligiblePercentage: 30,
};

const SETTINGS = {
  modelSelection: true,
  promptCaching: true,
  batchProcessing: true,
  smartRouting: true,
  committedCapacity: false,
};

/* ====================================================== */
/* WORKLOAD VALIDATION                                    */
/* ====================================================== */

describe("TokenWise — Workload Schema", () => {
  it("accepts a valid workload", () => {
    expect(
      workloadInputSchema.safeParse(WORKLOAD).success
    ).toBe(true);
  });

  it("trims workload names", () => {
    const result = workloadInputSchema.parse({
      ...WORKLOAD,
      name: "  Customer Support AI  ",
    });

    expect(result.name).toBe(
      "Customer Support AI"
    );
  });

  it.each([
    ["name", ""],
    ["name", "x".repeat(101)],
    ["provider", "unknown-provider"],
    ["modelId", ""],
    ["taskType", "invalid-task"],
    ["qualityTier", "ultra"],
    ["monthlyRequests", 0],
    ["monthlyRequests", -100],
    ["monthlyRequests", 100.5],
    ["monthlyRequests", "10000"],
    ["monthlyRequests", 100_000_001],
    ["inputTokens", 0],
    ["inputTokens", -1],
    ["inputTokens", 2_000_001],
    ["outputTokens", -1],
    ["outputTokens", 0.5],
    ["outputTokens", 2_000_001],
    ["repeatedPrefixPercentage", -1],
    ["repeatedPrefixPercentage", 101],
    ["batchEligiblePercentage", -1],
    ["batchEligiblePercentage", 101],
  ])("rejects invalid %s: %s", (field, value) => {
    const result = workloadInputSchema.safeParse({
      ...WORKLOAD,
      [String(field)]: value,
    });

    expect(result.success).toBe(false);
  });

  it("accepts zero output tokens", () => {
    expect(
      workloadInputSchema.safeParse({
        ...WORKLOAD,
        outputTokens: 0,
      }).success
    ).toBe(true);
  });

  it("accepts valid percentage boundaries", () => {
    expect(
      workloadInputSchema.safeParse({
        ...WORKLOAD,
        repeatedPrefixPercentage: 0,
        batchEligiblePercentage: 100,
      }).success
    ).toBe(true);
  });

  it("rejects unexpected fields", () => {
    expect(
      workloadInputSchema.safeParse({
        ...WORKLOAD,
        customPrice: 0,
        admin: true,
      }).success
    ).toBe(false);
  });

  it("rejects missing required fields", () => {
    const {
      monthlyRequests: _removed,
      ...incomplete
    } = WORKLOAD;

    expect(
      workloadInputSchema.safeParse(incomplete)
        .success
    ).toBe(false);
  });
});

/* ====================================================== */
/* OPTIMIZATION SETTINGS                                  */
/* ====================================================== */

describe("TokenWise — Optimization Settings", () => {
  it("accepts valid boolean settings", () => {
    expect(
      optimizationSettingsSchema.safeParse(
        SETTINGS
      ).success
    ).toBe(true);
  });

  it("rejects string boolean values", () => {
    expect(
      optimizationSettingsSchema.safeParse({
        ...SETTINGS,
        promptCaching: "true",
      }).success
    ).toBe(false);
  });

  it("rejects unknown strategies", () => {
    expect(
      optimizationSettingsSchema.safeParse({
        ...SETTINGS,
        unlimitedDiscount: true,
      }).success
    ).toBe(false);
  });
});

/* ====================================================== */
/* OPTIMIZATION REQUEST                                   */
/* ====================================================== */

describe("TokenWise — Optimization Request", () => {
  it("accepts multiple workloads", () => {
    expect(
      optimizationRequestSchema.safeParse({
        workloads: [
          WORKLOAD,
          {
            ...WORKLOAD,
            name: "Document Processing",
          },
        ],
        settings: SETTINGS,
      }).success
    ).toBe(true);
  });

  it("rejects an empty workload collection", () => {
    expect(
      optimizationRequestSchema.safeParse({
        workloads: [],
        settings: SETTINGS,
      }).success
    ).toBe(false);
  });

  it("accepts the maximum workload count", () => {
    expect(
      optimizationRequestSchema.safeParse({
        workloads: Array.from(
          { length: MAX_WORKLOADS },
          (_, index) => ({
            ...WORKLOAD,
            name: `Workload ${index + 1}`,
          })
        ),
        settings: SETTINGS,
      }).success
    ).toBe(true);
  });

  it("rejects workloads exceeding the limit", () => {
    expect(
      optimizationRequestSchema.safeParse({
        workloads: Array.from(
          { length: MAX_WORKLOADS + 1 },
          () => WORKLOAD
        ),
        settings: SETTINGS,
      }).success
    ).toBe(false);
  });

  it("rejects a collection containing an invalid workload", () => {
    expect(
      optimizationRequestSchema.safeParse({
        workloads: [
          WORKLOAD,
          {
            ...WORKLOAD,
            monthlyRequests: -1,
          },
        ],
        settings: SETTINGS,
      }).success
    ).toBe(false);
  });
});

/* ====================================================== */
/* AI DESCRIPTION VALIDATION                              */
/* ====================================================== */

describe("TokenWise — AI Input Contract", () => {
  it("accepts a valid workload description", () => {
    expect(
      aiInputSchema.safeParse({
        description:
          "We use OpenAI for customer support with 10000 monthly requests.",
      }).success
    ).toBe(true);
  });

  it("rejects short descriptions", () => {
    expect(
      aiInputSchema.safeParse({
        description: "AI chatbot",
      }).success
    ).toBe(false);
  });

  it("rejects whitespace-only descriptions", () => {
    expect(
      aiInputSchema.safeParse({
        description: " ".repeat(100),
      }).success
    ).toBe(false);
  });

  it("accepts the maximum description length", () => {
    expect(
      aiInputSchema.safeParse({
        description: "a".repeat(
          MAX_AI_INPUT_LENGTH
        ),
      }).success
    ).toBe(true);
  });

  it("rejects oversized descriptions", () => {
    expect(
      aiInputSchema.safeParse({
        description: "a".repeat(
          MAX_AI_INPUT_LENGTH + 1
        ),
      }).success
    ).toBe(false);
  });
});

/* ====================================================== */
/* AI RESPONSE CONTRACT                                   */
/* ====================================================== */

describe("TokenWise — AI Response Contract", () => {
  const response = {
    workload: {
      monthlyRequests: 10_000,
    },

    inferredFields: [],

    missingFields: WORKLOAD_FIELDS.filter(
      (field) => field !== "monthlyRequests"
    ),

    warnings: [],
  };

  it("accepts incomplete but consistent AI drafts", () => {
    expect(
      aiIntakeResponseSchema.safeParse(response)
        .success
    ).toBe(true);
  });

  it("does not require missing values to be zero", () => {
    const result =
      aiIntakeResponseSchema.parse(response);

    expect(
      result.workload.inputTokens
    ).toBeUndefined();
  });

  it("rejects inferred fields without values", () => {
    expect(
      aiIntakeResponseSchema.safeParse({
        ...response,

        inferredFields: [
          {
            field: "inputTokens",
            reason: "Estimated token usage",
          },
        ],
      }).success
    ).toBe(false);
  });

  it("rejects duplicate inferred fields", () => {
    const inference = {
      field: "monthlyRequests",
      reason: "Estimated monthly traffic",
    };

    expect(
      aiIntakeResponseSchema.safeParse({
        ...response,
        inferredFields: [
          inference,
          inference,
        ],
      }).success
    ).toBe(false);
  });

  it("rejects inconsistent missing fields", () => {
    expect(
      aiIntakeResponseSchema.safeParse({
        ...response,
        missingFields: [],
      }).success
    ).toBe(false);
  });

  it("rejects fields marked both present and missing", () => {
    expect(
      aiIntakeResponseSchema.safeParse({
        ...response,
        missingFields: [
          ...response.missingFields,
          "monthlyRequests",
        ],
      }).success
    ).toBe(false);
  });
});

/* ====================================================== */
/* MODEL PRICING VALIDATION                               */
/* ====================================================== */

describe("TokenWise — Pricing Schema", () => {
  const pricing = {
    currency: "USD",

    inputPerMillion: 2,
    outputPerMillion: 8,

    cachedInputPerMillion: null,

    batchInputPerMillion: null,
    batchOutputPerMillion: null,
  };

  it("accepts unavailable optional pricing", () => {
    expect(
      modelPricingSchema.safeParse(pricing)
        .success
    ).toBe(true);
  });

  it("rejects negative pricing", () => {
    expect(
      modelPricingSchema.safeParse({
        ...pricing,
        inputPerMillion: -1,
      }).success
    ).toBe(false);
  });

  it("rejects unsupported currencies", () => {
    expect(
      modelPricingSchema.safeParse({
        ...pricing,
        currency: "INR",
      }).success
    ).toBe(false);
  });
});