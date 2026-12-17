import type {
  Provider,
  TaskType,
  QualityTier,
  ModelTier,
  WorkloadInput,
  OptimizationSettings,
  OptimizerConfiguration,
} from "../types/workload";

/* ====================================================== */
/* LOCAL STORAGE                                          */
/* ====================================================== */

export const WORKLOAD_STORAGE_KEY =
  "tokenwise-workloads-v1";

/* ====================================================== */
/* PROVIDER INFORMATION                                   */
/* ====================================================== */

interface ProviderInfo {
  id: Provider;
  name: string;
  description: string;
  logo: string;
}

export const PROVIDER_OPTIONS: ProviderInfo[] = [
  {
    id: "openai",
    name: "OpenAI",
    description: "GPT models",
    logo: "providers/openai.svg",
  },
  {
    id: "anthropic",
    name: "Anthropic",
    description: "Claude models",
    logo: "providers/anthropic.svg",
  },
  {
    id: "google",
    name: "Google",
    description: "Gemini models",
    logo: "providers/gemini.svg",
  },
  {
    id: "mistral",
    name: "Mistral AI",
    description: "Mistral models",
    logo: "providers/mistral.svg",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    description: "DeepSeek models",
    logo: "providers/deepseek.svg",
  },
  {
    id: "groq",
    name: "Groq",
    description: "Hosted open-weight models",
    logo: "providers/groq.svg",
  },
];

/* ====================================================== */
/* TASK TYPE OPTIONS                                      */
/* ====================================================== */

export const TASK_OPTIONS: {
  value: TaskType;
  label: string;
  description: string;
}[] = [
  {
    value: "chat",
    label: "Chat & Conversation",
    description: "Chatbots and conversational assistants",
  },
  {
    value: "classification-extraction",
    label: "Classification & Extraction",
    description: "Categorization and structured data extraction",
  },
  {
    value: "summarization",
    label: "Summarization",
    description: "Document and content summarization",
  },
  {
    value: "code",
    label: "Code Generation",
    description: "Programming and code assistance",
  },
  {
    value: "rag",
    label: "Retrieval-Augmented Generation",
    description: "Knowledge-based AI applications",
  },
  {
    value: "agentic",
    label: "Agentic Workflows",
    description: "Multi-step AI agents and tool usage",
  },
];

/* ====================================================== */
/* QUALITY OPTIONS                                        */
/* ====================================================== */

export const QUALITY_OPTIONS: {
  value: QualityTier;
  label: string;
  description: string;
}[] = [
  {
    value: "high",
    label: "High Quality",
    description: "Complex tasks with demanding quality requirements",
  },
  {
    value: "medium",
    label: "Balanced Quality",
    description: "Balance response quality and cost efficiency",
  },
  {
    value: "low",
    label: "Basic Quality",
    description: "Simple tasks with lower complexity",
  },
];

/* ====================================================== */
/* MODEL TIER INFORMATION                                 */
/* ====================================================== */

export const MODEL_TIER_OPTIONS: {
  value: ModelTier;
  label: string;
  description: string;
}[] = [
  {
    value: "flagship",
    label: "Flagship",
    description: "Highest-capability model tier",
  },
  {
    value: "mid",
    label: "Balanced",
    description: "Mid-tier performance and efficiency",
  },
  {
    value: "smallest",
    label: "Efficient",
    description: "Smallest supported model tier",
  },
];

/* ====================================================== */
/* DEFAULT WORKLOAD                                       */
/* ====================================================== */

export const DEFAULT_WORKLOAD: WorkloadInput = {
  name: "",

  provider: "openai",

  modelId: "",

  taskType: "chat",

  qualityTier: "medium",

  monthlyRequests: 10_000,

  inputTokens: 1000,

  outputTokens: 500,

  repeatedPrefixPercentage: 0,

  batchEligiblePercentage: 0,
};

/* ====================================================== */
/* DEFAULT OPTIMIZATION SETTINGS                          */
/* ====================================================== */

export const DEFAULT_OPTIMIZATION_SETTINGS:
  OptimizationSettings = {
    modelSelection: true,

    promptCaching: true,

    batchProcessing: true,

    smartRouting: true,

    committedCapacity: false,
  };

/* ====================================================== */
/* DEFAULT CONFIGURATION                                  */
/* ====================================================== */

export const createDefaultConfiguration =
  (): OptimizerConfiguration => ({
    version: 1,

    workloads: [],

    settings: {
      ...DEFAULT_OPTIMIZATION_SETTINGS,
    },

    updatedAt: new Date().toISOString(),
  });

/* ====================================================== */
/* AI INPUT EXAMPLES                                      */
/* ====================================================== */

export const AI_INPUT_EXAMPLES = [
  {
    title: "Customer Support",
    description:
      "We use a Gemini model for customer support with " +
      "100,000 monthly requests, 2,000 input tokens and " +
      "500 output tokens per request. Around 40% of the " +
      "input is a repeated system prompt.",
  },
  {
    title: "Document Processing",
    description:
      "Our application summarizes 50,000 documents every " +
      "month using Claude. Each request consumes around " +
      "8,000 input tokens and 800 output tokens. About " +
      "70% of requests can be processed in batches.",
  },
  {
    title: "Code Assistant",
    description:
      "We use an OpenAI model for code generation with " +
      "25,000 monthly requests, averaging 3,000 input " +
      "tokens and 1,500 output tokens. We require high " +
      "quality responses.",
  },
  {
    title: "Data Extraction",
    description:
      "Our platform extracts structured information " +
      "from 200,000 records every month. Each request " +
      "uses 500 input tokens and 100 output tokens. " +
      "Approximately 90% of requests are batch eligible.",
  },
];