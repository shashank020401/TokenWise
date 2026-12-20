import {
  describe,
  expect,
  it,
} from "vitest";

import {
  parseIntakeRequest,
  parseIntakeResponse,
  IntakeValidationError,
} from "../../src/schemas/intakeSchema.js";

import {
  INTAKE_FIELDS,
} from "../../src/types/intake.js";

import {
  MAX_DESCRIPTION_CHARS,
  MAX_AI_WORKLOADS,
} from "../../src/config/intakeConfig.js";

/* ====================================================== */
/* FIXTURES                                               */
/* ====================================================== */

type IntakeField =
  (typeof INTAKE_FIELDS)[number];

type Cell = {
  value: string | number | null;
  evidence: string | null;
  inferenceReason: string | null;
};

type Row = Record<IntakeField, Cell>;

const DESCRIPTION =
  "Support chatbot uses gpt-6.2-sol with 10000 monthly requests. " +
  "Document processing handles 5000 monthly requests.";

function blank(): Cell {
  return {
    value: null,
    evidence: null,
    inferenceReason: null,
  };
}

function reported(
  value: string | number,
  evidence: string
): Cell {
  return {
    value,
    evidence,
    inferenceReason: null,
  };
}

function inferred(
  value: string | number,
  reason: string
): Cell {
  return {
    value,
    evidence: null,
    inferenceReason: reason,
  };
}

function createRow(): Row {
  return Object.fromEntries(
    INTAKE_FIELDS.map((field) => [
      field,
      blank(),
    ])
  ) as Row;
}

function createSupportRow(): Row {
  const row = createRow();

  row.name = reported(
    "Support chatbot",
    "Support chatbot"
  );

  row.modelId = reported(
    "gpt-6.2-sol",
    "gpt-6.2-sol"
  );

  row.monthlyRequests = reported(
    10_000,
    "10000 monthly requests"
  );

  row.taskType = inferred(
    "chat",
    "Support chatbot suggests conversation."
  );

  return row;
}

function serialize(
  workloads: Row[],
  truncated = false
): string {
  return JSON.stringify({
    workloads,
    truncated,
  });
}

/* ====================================================== */
/* REQUEST VALIDATION                                     */
/* ====================================================== */

describe("TokenWise — Intake Request Validation", () => {
  it("accepts a valid description", () => {
    expect(
      parseIntakeRequest({
        description: DESCRIPTION,
      })
    ).toBe(DESCRIPTION);
  });

  it("trims description whitespace", () => {
    expect(
      parseIntakeRequest({
        description: `  ${DESCRIPTION}  `,
      })
    ).toBe(DESCRIPTION);
  });

  it("rejects descriptions exceeding configured limits", () => {
    expect(() =>
      parseIntakeRequest({
        description: "x".repeat(
          MAX_DESCRIPTION_CHARS + 1
        ),
      })
    ).toThrow(IntakeValidationError);
  });

  it("rejects unexpected request properties", () => {
    expect(() =>
      parseIntakeRequest({
        description: DESCRIPTION,
        model: "unauthorized-model",
      })
    ).toThrow(IntakeValidationError);
  });

  it("rejects non-string descriptions", () => {
    expect(() =>
      parseIntakeRequest({
        description: 12345,
      })
    ).toThrow(IntakeValidationError);
  });

  it("rejects obvious API key patterns", () => {
    const fakeKey =
      "sk-" + "a".repeat(40);

    expect(() =>
      parseIntakeRequest({
        description:
          `My workload uses API key ${fakeKey}`,
      })
    ).toThrow(IntakeValidationError);
  });
});

/* ====================================================== */
/* STRUCTURED EXTRACTION                                  */
/* ====================================================== */

describe("TokenWise — Structured AI Extraction", () => {
  it("extracts a valid partial workload", () => {
    const result = parseIntakeResponse(
      serialize([createSupportRow()]),
      DESCRIPTION
    );

    expect(result.workloads).toHaveLength(1);

    expect(
      result.workloads[0]?.values.monthlyRequests
    ).toBe(10_000);
  });

  it("extracts multiple independent workloads", () => {
    const second = createRow();

    second.name = reported(
      "Document processing",
      "Document processing"
    );

    second.monthlyRequests = reported(
      5000,
      "5000 monthly requests"
    );

    const result = parseIntakeResponse(
      serialize([
        createSupportRow(),
        second,
      ]),
      DESCRIPTION
    );

    expect(result.workloads).toHaveLength(2);

    expect(
      result.workloads[0]?.values.monthlyRequests
    ).toBe(10_000);

    expect(
      result.workloads[1]?.values.monthlyRequests
    ).toBe(5000);
  });

  it("derives the provider from a catalog model", () => {
    const result = parseIntakeResponse(
      serialize([createSupportRow()]),
      DESCRIPTION
    );

    const workload = result.workloads[0]!;

    expect(workload.values.provider).toBe(
      "openai"
    );

    expect(
      workload.inferredFields.some(
        (field) => field.field === "provider"
      )
    ).toBe(true);

    expect(
      workload.missingFields
    ).not.toContain("provider");
  });

  it("preserves missing numeric values", () => {
    const result = parseIntakeResponse(
      serialize([createSupportRow()]),
      DESCRIPTION
    );

    const workload = result.workloads[0]!;

    expect(
      workload.values.inputTokens
    ).toBeUndefined();

    expect(
      workload.missingFields
    ).toContain("inputTokens");
  });

  it("distinguishes explicit zero from missing values", () => {
    const row = createSupportRow();

    row.outputTokens = reported(
      0,
      "zero output tokens"
    );

    const result = parseIntakeResponse(
      serialize([row]),
      DESCRIPTION + " zero output tokens"
    );

    expect(
      result.workloads[0]?.values.outputTokens
    ).toBe(0);

    expect(
      result.workloads[0]?.missingFields
    ).not.toContain("outputTokens");
  });

  it("preserves reported evidence", () => {
    const result = parseIntakeResponse(
      serialize([createSupportRow()]),
      DESCRIPTION
    );

    expect(
      result.workloads[0]?.reportedFields
    ).toContainEqual({
      field: "monthlyRequests",
      evidence: "10000 monthly requests",
    });
  });

  it("preserves inferred field explanations", () => {
    const result = parseIntakeResponse(
      serialize([createSupportRow()]),
      DESCRIPTION
    );

    expect(
      result.workloads[0]?.inferredFields
    ).toContainEqual({
      field: "taskType",
      reason:
        "Support chatbot suggests conversation.",
    });
  });

  it("ignores completely empty extracted workloads", () => {
    const result = parseIntakeResponse(
      serialize([createRow()]),
      DESCRIPTION
    );

    expect(result.workloads).toHaveLength(0);
  });

  it("preserves the truncation indicator", () => {
    const result = parseIntakeResponse(
      serialize([createSupportRow()], true),
      DESCRIPTION
    );

    expect(result.truncated).toBe(true);
  });
});

/* ====================================================== */
/* INVALID AI RESPONSES                                   */
/* ====================================================== */

describe("TokenWise — Invalid AI Responses", () => {
  it("rejects malformed JSON", () => {
    expect(() =>
      parseIntakeResponse(
        "invalid JSON",
        DESCRIPTION
      )
    ).toThrow(IntakeValidationError);
  });

  it("rejects unknown model identifiers", () => {
    const row = createSupportRow();

    row.modelId = inferred(
      "invented-model",
      "Invalid model fixture"
    );

    expect(() =>
      parseIntakeResponse(
        serialize([row]),
        DESCRIPTION
      )
    ).toThrow(IntakeValidationError);
  });

  it("rejects provider and model mismatches", () => {
    const row = createSupportRow();

    row.provider = inferred(
      "google",
      "Invalid provider fixture"
    );

    expect(() =>
      parseIntakeResponse(
        serialize([row]),
        DESCRIPTION
      )
    ).toThrow(IntakeValidationError);
  });

  it("rejects fabricated evidence", () => {
    const row = createSupportRow();

    row.inputTokens = reported(
      2000,
      "Evidence not present in description"
    );

    expect(() =>
      parseIntakeResponse(
        serialize([row]),
        DESCRIPTION
      )
    ).toThrow(IntakeValidationError);
  });

  it("rejects ambiguous field provenance", () => {
    const row = createSupportRow();

    row.monthlyRequests = {
      value: 10_000,
      evidence: "10000 monthly requests",
      inferenceReason: "Estimated value",
    };

    expect(() =>
      parseIntakeResponse(
        serialize([row]),
        DESCRIPTION
      )
    ).toThrow(IntakeValidationError);
  });

  it("rejects oversized workload collections", () => {
    const workloads = Array.from(
      { length: MAX_AI_WORKLOADS + 1 },
      () => createSupportRow()
    );

    expect(() =>
      parseIntakeResponse(
        serialize(workloads),
        DESCRIPTION
      )
    ).toThrow(IntakeValidationError);
  });

  it.each([
    -1,
    100.5,
    "10000",
    100_000_001,
  ])("rejects invalid request count %s", (value) => {
    const row = createSupportRow();

    row.monthlyRequests = inferred(
      value,
      "Invalid numeric fixture"
    );

    expect(() =>
      parseIntakeResponse(
        serialize([row]),
        DESCRIPTION
      )
    ).toThrow(IntakeValidationError);
  });

  it("rejects unexpected extraction properties", () => {
    const response = JSON.stringify({
      workloads: [createSupportRow()],
      truncated: false,
      overridePricing: true,
    });

    expect(() =>
      parseIntakeResponse(
        response,
        DESCRIPTION
      )
    ).toThrow(IntakeValidationError);
  });
});