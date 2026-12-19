import { defineModel, rates } from "./defineModel.js";
import type { ModelDefinition } from "../../types/model.js";

export const openaiModels = [
  defineModel({
    id: "gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    provider: "openai",
    tier: "flagship",
    pricing: rates(8, 40, 0.4, 4, 20),
    qualitySourceUrl: "https://developers.openai.com/api/docs/models/gpt-6.3-astra",
    cacheKind: "write-priced",
    cacheWriteRates: [
      {
        "retentionMinutes": 30,
        "perMillion": 10.0
      },
      {
        "retentionMinutes": 720,
        "perMillion": 20.0
      }
    ],
    notes: [
      "Short rates apply at or below 272,000 input tokens; long rates apply to the full request above that threshold.",
      "Standard global text rates; includes neither priority nor regional uplift. Cache writes replace base input. Batch/cache stacking not modeled."
    ],
    longContext: {
      thresholdInputTokens: 272000,
      pricing: rates(16, 60.0, 0.8, 8, 30.0),
      cacheWriteRates: [
        {
          "retentionMinutes": 30,
          "perMillion": 20.0
        },
        {
          "retentionMinutes": 720,
          "perMillion": 40.0
        }
      ],
    },
    quality: {
      "chat": ["high", "Flagship reasoning and document work support complex conversation."],
      "classification-extraction": ["high", "Strong reasoning and structured workflows suit demanding extraction."],
      "summarization": ["high", "Document work supports difficult synthesis; fidelity still needs evaluation."],
      "code": ["high", "Official flagship positioning emphasizes engineering and coding."],
      "rag": ["high", "Reasoning and tool support suit grounded question answering; retrieval quality remains separate."],
      "agentic": ["high", "Official positioning emphasizes complex multi-step and tool workflows."],
    },
  }),
  defineModel({
    id: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    provider: "openai",
    tier: "mid",
    pricing: rates(2, 10, 0.1, 1, 5),
    qualitySourceUrl: "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
    cacheKind: "write-priced",
    cacheWriteRates: [
      {
        "retentionMinutes": 30,
        "perMillion": 2.5
      },
      {
        "retentionMinutes": 720,
        "perMillion": 5.0
      }
    ],
    notes: [
      "Short rates apply at or below 272,000 input tokens; long rates apply to the full request above that threshold.",
      "Standard global text rates; includes neither priority nor regional uplift. Cache writes replace base input. Batch/cache stacking not modeled."
    ],
    longContext: {
      thresholdInputTokens: 272000,
      pricing: rates(4, 15.0, 0.2, 2, 7.5),
      cacheWriteRates: [
        {
          "retentionMinutes": 30,
          "perMillion": 5.0
        },
        {
          "retentionMinutes": 720,
          "perMillion": 10.0
        }
      ],
    },
    quality: {
      "chat": ["high", "Positioned for everyday professional work."],
      "classification-extraction": ["high", "Routine structured work fits its general-purpose capability."],
      "summarization": ["high", "Document drafting and clear writing support synthesis."],
      "code": ["high", "Official selection guidance recommends it for coding and testing."],
      "rag": ["medium", "Good general reasoning; difficult retrieval synthesis should be tested."],
      "agentic": ["high", "Positioned for agents and multi-step workflows at scale."],
    },
  }),
  defineModel({
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "openai",
    tier: "smallest",
    pricing: rates(0.1, 0.5, 0.01, 0.05, 0.25),
    qualitySourceUrl: "https://developers.openai.com/api/docs/models/gpt-6-luna",
    cacheKind: "write-priced",
    cacheWriteRates: [
      {
        "retentionMinutes": 30,
        "perMillion": 0.125
      },
      {
        "retentionMinutes": 720,
        "perMillion": 0.25
      }
    ],
    notes: [
      "Short rates apply at or below 272,000 input tokens; long rates apply to the full request above that threshold.",
      "Standard global text rates; includes neither priority nor regional uplift. Cache writes replace base input. Batch/cache stacking not modeled."
    ],
    longContext: {
      thresholdInputTokens: 272000,
      pricing: rates(0.2, 0.75, 0.02, 0.1, 0.375),
      cacheWriteRates: [
        {
          "retentionMinutes": 30,
          "perMillion": 0.25
        },
        {
          "retentionMinutes": 720,
          "perMillion": 0.5
        }
      ],
    },
    quality: {
      "chat": ["medium", "Frequent, bounded conversation fits its intended use."],
      "classification-extraction": ["high", "Official model selection guide identifies field extraction and triage."],
      "summarization": ["medium", "Suitable for short, bounded summaries; long synthesis requires evaluation."],
      "code": ["low", "Model positioning favors bounded tasks rather than difficult engineering."],
      "rag": ["medium", "Can answer routine questions from supplied context; complex evidence synthesis is uncertain."],
      "agentic": ["low", "Low-cost routine tasks are a better fit than autonomous multi-step planning."],
    },
  }),
] as const satisfies readonly ModelDefinition[];
