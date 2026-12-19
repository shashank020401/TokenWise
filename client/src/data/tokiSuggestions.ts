import type { TokiSuggestion } from "../types/toki";

export const TOKI_WELCOME_MESSAGE =
  "Hey! I'm Toki, your TokenWise AI Buddy. Let's make every token count!";

export const TOKI_SUGGESTIONS: TokiSuggestion[] = [
  {
    id: "reduce-costs",
    label: "Reduce my LLM costs",
    prompt: "How can I reduce my LLM costs without compromising quality?",
  },
  {
    id: "compare-models",
    label: "Choose the right model",
    prompt: "How do I choose a cost-effective LLM for my workload?",
  },
  {
    id: "explain-caching",
    label: "Explain prompt caching",
    prompt: "What is prompt caching, and when can it reduce token costs?",
  },
  {
    id: "batch-processing",
    label: "Explore batch processing",
    prompt: "How can batch processing reduce costs for eligible workloads?",
  },
  {
    id: "smart-routing",
    label: "Understand smart routing",
    prompt: "How does smart routing help optimize LLM spending?",
  },
  {
    id: "understand-results",
    label: "Understand my results",
    prompt: "How do I interpret the TokenWise optimization report and estimated savings?",
  },
];

export const TOKI_INPUT_PLACEHOLDER =
  "Ask Toki about LLM costs...";

export const TOKI_DEMO_NOTICE =
  "Demo mode · Local example replies, not live AI.";

export const TOKI_INPUT_LIMIT = 1000;