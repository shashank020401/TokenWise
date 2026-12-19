import { defineModel, rates } from "./defineModel.js";
import type { ModelDefinition } from "../../types/model.js";

export const deepseekModels = [
  defineModel({
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "deepseek",
    tier: "flagship",
    pricing: rates(1.32, 3.96, 0.044, null, null),
    qualitySourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    basis: "peak",
    cacheKind: "implicit",
    notes: [
      "Peak prices used as conservative estimates; published off-peak rates are 50% of peak.",
      "Two distinct currently priced models; retired aliases are excluded. Batch not verified."
    ],
    quality: {
      "chat": ["medium", "Thinking mode supports complex dialogue, but no task-specific benchmark is cited."],
      "classification-extraction": ["medium", "JSON output supports structured extraction; assess accuracy."],
      "summarization": ["medium", "Long context and reasoning support synthesis; evaluate fidelity."],
      "code": ["medium", "Prefix completion and thinking support coding; independent task evidence is not established here."],
      "rag": ["medium", "Long context and reasoning support supplied-context Q&A; test retrieval separately."],
      "agentic": ["medium", "Tool calls and reasoning support agents; multi-step reliability is unverified."],
    },
  }),
  defineModel({
    id: "deepseek-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "deepseek",
    tier: "smallest",
    pricing: rates(0.3, 1.2, 0.006, null, null),
    qualitySourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    basis: "peak",
    cacheKind: "implicit",
    notes: [
      "Peak prices used as conservative estimates; published off-peak rates are 50% of peak.",
      "Two distinct currently priced models; retired aliases are excluded. Batch not verified."
    ],
    quality: {
      "chat": ["medium", "Fast variant supports general text conversation."],
      "classification-extraction": ["medium", "JSON outputs support routine extraction; validate accuracy."],
      "summarization": ["medium", "Long context supports summarization; quality should be evaluated."],
      "code": ["medium", "Prefix completion and thinking mode support scoped coding tasks."],
      "rag": ["medium", "Long context supports supplied-context Q&A; test grounding."],
      "agentic": ["medium", "Tool calling supports scoped agent tasks; validate multi-step performance."],
    },
  }),
] as const satisfies readonly ModelDefinition[];
