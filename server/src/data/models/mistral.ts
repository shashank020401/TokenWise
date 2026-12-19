import { defineModel, rates } from "./defineModel.js";
import type { ModelDefinition } from "../../types/model.js";

export const mistralModels = [
  defineModel({
    id: "mistral-large",
    name: "Mistral Large 4",
    provider: "mistral",
    tier: "flagship",
    pricing: rates(0.7, 2.1, 0.07, 0.35, 1.05),
    qualitySourceUrl: "https://docs.mistral.ai/models/mistral-large-4-0",
    cacheKind: "unverified",
    batchSourceUrl: "https://docs.mistral.ai/inference/batch-processing",
    notes: [
      "Global standard text prices; regional inference may cost extra.",
      "Batch rates use the documented 50% reduction. Cache write details are not modeled; no automatic cache recommendation."
    ],
    quality: {
      "chat": ["high", "Generalist hybrid reasoning supports complex chat."],
      "classification-extraction": ["high", "Structured outputs and reasoning support extraction."],
      "summarization": ["high", "Document Q&A and reasoning indicate strong synthesis capabilities."],
      "code": ["high", "Official positioning emphasizes agentic coding."],
      "rag": ["high", "Document Q&A and reasoning support grounded answer synthesis."],
      "agentic": ["high", "Agentic workflows and tools are core capabilities."],
    },
  }),
  defineModel({
    id: "mistral-small-2603",
    name: "Mistral Small 4",
    provider: "mistral",
    tier: "mid",
    pricing: rates(0.15, 0.6, null, 0.075, 0.3),
    qualitySourceUrl: "https://docs.mistral.ai/models/mistral-small-4-0-26-03/",
    cacheKind: "unverified",
    batchSourceUrl: "https://docs.mistral.ai/inference/batch-processing",
    notes: [
      "Global standard text prices; regional inference may cost extra.",
      "Batch rates use the documented 50% reduction. Cache write details are not modeled; no automatic cache recommendation."
    ],
    quality: {
      "chat": ["high", "Hybrid instruct and reasoning model supports everyday dialogue."],
      "classification-extraction": ["high", "Structured outputs suit classification and extraction."],
      "summarization": ["medium", "Document Q&A and reasoning fit summaries; evaluate complex synthesis."],
      "code": ["high", "Unifies instruction, reasoning, and coding capabilities."],
      "rag": ["medium", "Document Q&A supports grounded tasks; retrieval results require testing."],
      "agentic": ["medium", "Agents and function calling support bounded multi-step tasks."],
    },
  }),
  defineModel({
    id: "ministral-3b-2512",
    name: "Ministral 3 3B",
    provider: "mistral",
    tier: "smallest",
    pricing: rates(0.1, 0.1, null, 0.05, 0.05),
    qualitySourceUrl: "https://docs.mistral.ai/models/ministral-3-3b-25-12",
    cacheKind: "unverified",
    batchSourceUrl: "https://docs.mistral.ai/inference/batch-processing",
    notes: [
      "Global standard text prices; regional inference may cost extra.",
      "Batch rates use the documented 50% reduction. Cache write details are not modeled; no automatic cache recommendation."
    ],
    quality: {
      "chat": ["medium", "Compact model suits simple conversations."],
      "classification-extraction": ["medium", "Structured outputs suit straightforward extraction; verify reliability."],
      "summarization": ["medium", "Short summaries fit lightweight tasks."],
      "code": ["low", "Small model is positioned for edge efficiency rather than complex code."],
      "rag": ["low", "Compact model should be evaluated before complex grounded synthesis."],
      "agentic": ["low", "Function calling exists, but small size makes autonomous workflows uncertain."],
    },
  }),
] as const satisfies readonly ModelDefinition[];
