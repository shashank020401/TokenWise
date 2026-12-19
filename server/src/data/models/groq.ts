import { defineModel, rates } from "./defineModel.js";
import type { ModelDefinition } from "../../types/model.js";

export const groqModels = [
  defineModel({
    id: "openai/gpt-oss-120b",
    name: "GPT-OSS 120B (Groq)",
    provider: "groq",
    tier: "flagship",
    pricing: rates(0.33, 0.71, 0.17, 0.165, 0.355),
    qualitySourceUrl: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
    pricingSourceUrl: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
    cacheKind: "implicit",
    batchSourceUrl: "https://console.groq.com/docs/batch",
    notes: [
      "Groq-hosted rates, not OpenAI direct API rates.",
      "Batch is half of standard and explicitly does not stack with prompt caching."
    ],
    quality: {
      "chat": ["high", "High-capability reasoning model supports complex conversation."],
      "classification-extraction": ["high", "JSON schema support and reasoning suit structured extraction."],
      "summarization": ["medium", "Long context supports summarization; validate fidelity."],
      "code": ["high", "Groq card cites competitive math and coding performance."],
      "rag": ["medium", "Research and reasoning support grounded synthesis; retrieval quality remains separate."],
      "agentic": ["high", "Model card emphasizes advanced agentic use and tool invocation."],
    },
  }),
  defineModel({
    id: "openai/gpt-oss-20b",
    name: "GPT-OSS 20B (Groq)",
    provider: "groq",
    tier: "smallest",
    pricing: rates(0.17, 0.36, 0.09, 0.085, 0.18),
    qualitySourceUrl: "https://console.groq.com/docs/model/openai/gpt-oss-20b",
    pricingSourceUrl: "https://console.groq.com/docs/model/openai/gpt-oss-20b",
    cacheKind: "implicit",
    batchSourceUrl: "https://console.groq.com/docs/batch",
    notes: [
      "Groq-hosted rates, not OpenAI direct API rates.",
      "Batch is half of standard and explicitly does not stack with prompt caching."
    ],
    quality: {
      "chat": ["medium", "Efficient general reasoning fits ordinary conversation."],
      "classification-extraction": ["high", "Structured output support fits high-volume extraction."],
      "summarization": ["medium", "Suitable for routine summaries; compare on long documents."],
      "code": ["medium", "Reasoning and code execution support scoped coding."],
      "rag": ["medium", "Context and reasoning support retrieval responses; verify grounding."],
      "agentic": ["medium", "Tool support enables bounded workflows; test autonomy."],
    },
  }),
] as const satisfies readonly ModelDefinition[];
