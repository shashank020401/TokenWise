import type { Provider } from "../constants/providers.js";

export const CATALOG_VERSION = "2026-12-19.1";
export const PRICING_VERIFIED_AT = "2026-12-19";

export const PRICING_SOURCES: Readonly<Record<Provider, string>> = {
  openai: "https://developers.openai.com/api/docs/pricing",
  anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  google: "https://aistudio.google.com/docs/pricing",
  mistral: "https://docs.mistral.ai/inference/pricing",
  deepseek: "https://api-docs.deepseek.com/quick_start/pricing/",
  groq: "https://console.groq.com/docs/models",
};

export const BATCH_SOURCES = {
  mistral: "https://docs.mistral.ai/inference/batch-processing",
  groq: "https://console.groq.com/docs/batch",
} as const;
