import { defineModel, rates } from "./defineModel.js";
import type { ModelDefinition } from "../../types/model.js";

export const googleModels = [
  defineModel({
    id: "gemini-4-carbon",
    name: "Gemini Carbon",
    provider: "google",
    tier: "flagship",
    pricing: rates(4, 20, 0.2, 2, 10),
    qualitySourceUrl: "https://aistudio.google.com/docs/models/gemini-4-carbon",
    pricingSourceUrl: "https://aistudio.google.com/docs/pricing#gemini-4-carbon",
    cacheKind: "implicit",
    notes: [
      "Paid Gemini API text rates, output includes thinking tokens.",
      "Batch/cache stacking not modeled.",
      "Implicit caching only. Google announces paid cache writes on Gemini 4 from 2027-01-12; refresh this record before that date."
    ],
    quality: {
      "chat": ["high", "Advanced reasoning and factual synthesis suit complex chat."],
      "classification-extraction": ["high", "Strong reasoning suits difficult structured extraction."],
      "summarization": ["high", "Long-form generation and reasoning support synthesis."],
      "code": ["high", "Designed for complex software engineering."],
      "rag": ["high", "Factual accuracy and reasoning support grounded synthesis, contingent on retrieval."],
      "agentic": ["high", "Provider highlights autonomous multi-step agents."],
    },
  }),
  defineModel({
    id: "gemini-4-neon",
    name: "Gemini Neon",
    provider: "google",
    tier: "mid",
    pricing: rates(3, 15, 0.15, 1.5, 7.5),
    qualitySourceUrl: "https://aistudio.google.com/docs/models/gemini-4-neon",
    pricingSourceUrl: "https://aistudio.google.com/docs/pricing#gemini-4-neon",
    cacheKind: "implicit",
    notes: [
      "Paid Gemini API text rates, output includes thinking tokens.",
      "Batch/cache stacking not modeled.",
      "Implicit caching only. Google announces paid cache writes on Gemini 4 from 2027-01-12; refresh this record before that date."
    ],
    quality: {
      "chat": ["high", "General-purpose multimodal reasoning fits conversational use."],
      "classification-extraction": ["high", "General-purpose reasoning and structured data work support extraction."],
      "summarization": ["high", "Document processing and reasoning support synthesis."],
      "code": ["high", "Model positioned for capable fast reasoning; test repository-scale coding."],
      "rag": ["medium", "Long-context reasoning supports retrieval synthesis but accuracy is workload-dependent."],
      "agentic": ["high", "General-purpose reasoning and function calling support agent workflows."],
    },
  }),
  defineModel({
    id: "gemini-4-hydrogen",
    name: "Gemini Hydrogen",
    provider: "google",
    tier: "mid",
    pricing: rates(1.5, 7.5, 0.075, 0.75, 3.75),
    qualitySourceUrl: "https://aistudio.google.com/docs/models/gemini-4-hydrogen",
    pricingSourceUrl: "https://aistudio.google.com/docs/pricing#gemini-4-hydrogen",
    cacheKind: "implicit",
    notes: [
      "Paid Gemini API text rates, output includes thinking tokens.",
      "Batch/cache stacking not modeled.",
      "Implicit caching only. Google announces paid cache writes on Gemini 4 from 2027-01-12; refresh this record before that date."
    ],
    quality: {
      "chat": ["medium", "Lower-cost general-purpose text generation fits routine dialogue."],
      "classification-extraction": ["high", "Structured output and efficient processing fit classification and extraction."],
      "summarization": ["medium", "Routine document summarization is suitable; test long synthesis."],
      "code": ["medium", "Useful for bounded coding tasks; complex engineering requires evaluation."],
      "rag": ["medium", "Supports supplied-context question answering; test difficult grounding."],
      "agentic": ["medium", "Tool support makes scoped workflows plausible; verify multi-step reliability."],
    },
  }),
  defineModel({
    id: "gemini-3.5-flash-lite",
    name: "Gemini 3.5 Flash-Lite",
    provider: "google",
    tier: "smallest",
    pricing: rates(0.3, 2.5, 0.03, 0.15, 1.25),
    qualitySourceUrl: "https://aistudio.google.com/docs/models/gemini-3.5-flash-lite",
    pricingSourceUrl: "https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite",
    cacheKind: "storage-priced",
    cacheStoragePerMillionPerHour: 1,
    notes: [
      "Paid Gemini API text rates, output includes thinking tokens.",
      "Batch/cache stacking not modeled.",
      "Explicit cache storage is charged separately. Do not assume a cache-hit discount without accounting for storage."
    ],
    quality: {
      "chat": ["medium", "Efficient for repeated, routine dialogue."],
      "classification-extraction": ["high", "Official pricing overview emphasizes simple data processing."],
      "summarization": ["medium", "Suitable for bounded summarization; verify longer synthesis."],
      "code": ["low", "High-volume simple processing is its stated focus, not complex coding."],
      "rag": ["medium", "Routine retrieval responses are plausible but need evaluation."],
      "agentic": ["medium", "Official overview emphasizes high-volume agentic tasks; use scoped workflows."],
    },
  }),
] as const satisfies readonly ModelDefinition[];
