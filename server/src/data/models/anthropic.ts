import { defineModel, rates } from "./defineModel.js";
import type { ModelDefinition } from "../../types/model.js";

export const anthropicModels = [
  defineModel({
    id: "claude-fable-5-2",
    name: "Claude Fable 5.2",
    provider: "anthropic",
    tier: "flagship",
    pricing: rates(8, 40, 0.2, 4, 20),
    qualitySourceUrl: "https://platform.claude.com/docs/en/models/fable-5-2/overview",
    cacheKind: "write-priced",
    cacheWriteRates: [
      {
        "retentionMinutes": 5,
        "perMillion": 10.0
      },
      {
        "retentionMinutes": 60,
        "perMillion": 16
      }
    ],
    notes: [
      "Global Claude API text rates. Cache writes replace base input; cache reads and writes count toward prompt length. Batch/cache stacking not modeled."
    ],
    quality: {
      "chat": ["high", "Frontier reasoning fits complex dialogue."],
      "classification-extraction": ["high", "Demanding knowledge work supports complex extraction."],
      "summarization": ["high", "Long-horizon research and finished-document workflows support synthesis."],
      "code": ["high", "Designed for demanding engineering and reasoning."],
      "rag": ["high", "Deep research positioning supports multi-document synthesis, subject to retrieval quality."],
      "agentic": ["high", "Long-horizon agentic work is its stated purpose."],
    },
  }),
  defineModel({
    id: "claude-opus-5-5",
    name: "Claude Opus 5.5",
    provider: "anthropic",
    tier: "flagship",
    pricing: rates(4, 20, 0.2, 2, 10),
    qualitySourceUrl: "https://platform.claude.com/docs/en/models/opus-5-5/overview",
    cacheKind: "write-priced",
    cacheWriteRates: [
      {
        "retentionMinutes": 5,
        "perMillion": 5.0
      },
      {
        "retentionMinutes": 60,
        "perMillion": 8
      }
    ],
    notes: [
      "Global Claude API text rates. Cache writes replace base input; cache reads and writes count toward prompt length. Batch/cache stacking not modeled."
    ],
    quality: {
      "chat": ["high", "Strong knowledge-work capability supports complex chat."],
      "classification-extraction": ["high", "Complex knowledge work supports difficult extraction."],
      "summarization": ["high", "Document and knowledge-work positioning supports synthesis."],
      "code": ["high", "Designed for large-scale refactoring and agentic coding."],
      "rag": ["high", "Complex knowledge work supports grounded synthesis; retrieval must be evaluated."],
      "agentic": ["high", "Designed for long-running autonomous and enterprise agents."],
    },
  }),
  defineModel({
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    provider: "anthropic",
    tier: "mid",
    pricing: rates(2, 10, 0.1, 1, 5),
    qualitySourceUrl: "https://platform.claude.com/docs/en/models/sonnet-5-5/overview",
    cacheKind: "write-priced",
    cacheWriteRates: [
      {
        "retentionMinutes": 5,
        "perMillion": 2.5
      },
      {
        "retentionMinutes": 60,
        "perMillion": 4
      }
    ],
    notes: [
      "Global Claude API text rates. Cache writes replace base input; cache reads and writes count toward prompt length. Batch/cache stacking not modeled."
    ],
    quality: {
      "chat": ["high", "Enterprise and content workflows support general conversation."],
      "classification-extraction": ["high", "Well-scoped data analysis and enterprise tasks support extraction."],
      "summarization": ["high", "Content creation and analysis support summarization."],
      "code": ["high", "Official examples include bug fixes and targeted code generation."],
      "rag": ["medium", "Well-scoped document reasoning is promising; verify difficult retrieval cases."],
      "agentic": ["high", "Official examples include agentic tool use."],
    },
  }),
  defineModel({
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    provider: "anthropic",
    tier: "smallest",
    pricing: rates(0.1, 0.5, 0.01, 0.05, 0.25),
    qualitySourceUrl: "https://platform.claude.com/docs/en/models/haiku-5-5/overview",
    cacheKind: "write-priced",
    cacheWriteRates: [
      {
        "retentionMinutes": 5,
        "perMillion": 0.125
      },
      {
        "retentionMinutes": 60,
        "perMillion": 0.2
      }
    ],
    notes: [
      "Global Claude API text rates. Cache writes replace base input; cache reads and writes count toward prompt length. Batch/cache stacking not modeled."
    ],
    longContext: {
      thresholdInputTokens: 100000,
      pricing: rates(0.5, 2.5, 0.05, 0.25, 1.25),
      cacheWriteRates: [
        {
          "retentionMinutes": 5,
          "perMillion": 0.625
        },
        {
          "retentionMinutes": 60,
          "perMillion": 1
        }
      ],
    },
    quality: {
      "chat": ["medium", "Real-time high-volume interactions fit the model."],
      "classification-extraction": ["high", "The provider explicitly recommends classification, extraction and routing."],
      "summarization": ["medium", "Routine text summaries fit bounded high-volume work."],
      "code": ["medium", "Useful for scoped coding tasks; not positioned for complex autonomous engineering."],
      "rag": ["medium", "Can support short grounded responses; evaluate difficult evidence synthesis."],
      "agentic": ["medium", "Official examples include subagent work, not necessarily full autonomous orchestration."],
    },
  }),
] as const satisfies readonly ModelDefinition[];
