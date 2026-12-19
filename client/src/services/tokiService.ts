import type {
  TokiChatRequest,
  TokiChatResponse,
} from "../types/toki";

import {
  TOKI_INPUT_LIMIT,
} from "../data/tokiSuggestions";

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const RESPONSE_DELAY = 650;
const MAX_HISTORY_MESSAGES = 40;

/* ====================================================== */
/* KNOWLEDGE BASE TYPES                                   */
/* ====================================================== */

interface KnowledgeEntry {
  id: string;
  keywords: string[];
  response: string;
}

/* ====================================================== */
/* TOKI KNOWLEDGE BASE                                    */
/* ====================================================== */

const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    id: "identity",

    keywords: [
      "who are you",
      "your name",
      "about toki",
      "what can you do",
      "introduce yourself",
    ],

    response: `Hey! I'm Toki, your TokenWise AI Buddy. 🤖

I'm here to help you understand LLM costs and discover smarter ways to manage AI spending.

Here's what I can explain:

• Model selection
• Prompt caching
• Batch processing
• Smart routing
• Committed capacity
• Token usage and optimization reports

I'm currently running in local demo mode, using predefined educational responses rather than live AI.

Let's make every token count!`,
  },

  {
    id: "cost-optimization",

    keywords: [
      "reduce costs",
      "reduce my llm costs",
      "save money",
      "lower costs",
      "reduce spending",
      "cost optimization",
      "cheaper",
      "save tokens",
      "reduce token costs",
      "optimize spending",
    ],

    response: `Great question! Let's make your AI spending more efficient. ⚡

Here are five strategies worth exploring:

1. Model selection
Choose the smallest model that reliably meets your quality requirements.

2. Prompt caching
Reuse eligible repeated prompt prefixes to reduce input-token costs.

3. Batch processing
Process non-urgent requests using supported batch pricing.

4. Smart routing
Send simpler requests to lower-cost models while reserving stronger models for complex tasks.

5. Committed capacity
Evaluate whether predictable usage justifies a capacity commitment.

Use the TokenWise Optimizer to compare estimated savings based on your actual workload.

Always validate model quality before switching.`,
  },

  {
    id: "model-selection",

    keywords: [
      "choose a model",
      "choose the right model",
      "choose a cost effective llm",
      "compare models",
      "model selection",
      "best model",
      "cheapest model",
      "model quality",
      "model tier",
      "downgrade",
      "flagship",
      "smallest model",
    ],

    response: `Choosing the right model is about balancing quality, performance and cost. 🎯

TokenWise organizes models into three tiers:

• Flagship — intended for demanding workloads.
• Mid-tier — balances capability and cost.
• Smallest — suitable for simpler tasks when quality requirements are met.

For example:

• Classification: evaluate smaller models.
• Summarization: test smaller or mid-tier models.
• Complex coding: evaluate stronger models.
• Agentic workflows: consider reliability and tool-use requirements.

A lower-cost model is only a good alternative if it meets your application's quality standards.

Use representative test cases before changing your production model.`,
  },

  {
    id: "prompt-caching",

    keywords: [
      "prompt caching",
      "cache",
      "caching",
      "cached tokens",
      "repeated prefix",
      "system prompt",
      "cache hit",
    ],

    response: `Prompt caching can reduce the cost of repeatedly processing eligible input tokens. 💾

Imagine your application sends the same long system instructions with every request.

Instead of processing the entire prefix at standard input pricing each time, a supported provider may offer discounted cached-input pricing.

Caching is especially useful for:

• Repeated system instructions
• Shared reference documents
• Consistent prompt templates
• Multi-turn conversations with reusable prefixes

Actual savings depend on provider support, cache eligibility, hit rates, expiration and pricing.

TokenWise uses your repeated-prefix percentage and documented assumptions to estimate potential savings.`,
  },

  {
    id: "batch-processing",

    keywords: [
      "batch",
      "batch processing",
      "batch api",
      "bulk requests",
      "asynchronous",
      "offline processing",
      "batch eligible",
    ],

    response: `Batch processing is useful when your AI requests don't need immediate responses. 📦

Some providers offer discounted pricing for supported asynchronous batch workloads.

Good use cases include:

• Document summarization
• Large-scale classification
• Data extraction
• Content generation
• Offline evaluation

Batch processing may not be suitable for:

• Real-time chatbots
• Interactive applications
• Time-sensitive requests

In TokenWise, enter the percentage of your workload that can tolerate asynchronous processing.

The optimizer estimates potential savings using supported batch prices and workload eligibility.`,
  },

  {
    id: "smart-routing",

    keywords: [
      "smart routing",
      "routing",
      "route requests",
      "hybrid models",
      "multiple models",
      "model routing",
      "fallback model",
    ],

    response: `Smart routing helps you avoid using expensive models for every request. 🔀

The idea is to match request complexity with an appropriate model.

For example, an illustrative routing configuration might send:

• 70% of simpler requests to a lower-cost model.
• 30% of complex requests to a stronger model.

This is only an example, not a recommended universal split.

A production routing system should consider:

• Task complexity
• Required accuracy
• Latency requirements
• Model capabilities
• Fallback behavior

TokenWise estimates routing savings using explicit assumptions. Validate those assumptions against real workloads before deployment.`,
  },

  {
    id: "committed-capacity",

    keywords: [
      "committed capacity",
      "commitment",
      "reserved capacity",
      "capacity discount",
      "provisioned throughput",
      "20 percent discount",
    ],

    response: `Committed capacity may help organizations with predictable, sustained AI usage. 📊

Some providers offer commercial arrangements involving reserved capacity, committed spending or provisioned throughput.

Potential benefits include:

• More predictable costs
• Reserved processing capacity
• Possible pricing advantages

However, commitments can introduce minimum spending requirements and underutilization risks.

TokenWise models committed capacity using a hypothetical 20% discount.

This is an assignment assumption, not a guaranteed provider discount.

Check actual provider terms before making a commitment.`,
  },

  {
    id: "results",

    keywords: [
      "understand my results",
      "interpret the tokenwise optimization report",
      "optimization report",
      "estimated savings",
      "annual savings",
      "monthly savings",
      "results",
      "savings percentage",
      "cost comparison",
    ],

    response: `Your TokenWise report helps you understand where potential AI cost savings come from. 📈

Here are the important metrics:

• Current monthly cost — estimated spending before optimization.

• Optimized monthly cost — estimated spending after applicable strategies.

• Monthly savings — current cost minus optimized cost.

• Annual savings — monthly savings multiplied by 12.

• Savings percentage — monthly savings divided by current monthly cost, multiplied by 100 when current cost is greater than zero.

Review the workload breakdown, model alternatives, pricing sources and assumptions before acting on recommendations.

Estimated savings are projections, not guaranteed reductions in your actual bill.`,
  },

  {
    id: "token-usage",

    keywords: [
      "what is a token",
      "what are tokens",
      "token usage",
      "input tokens",
      "output tokens",
      "token pricing",
      "token calculation",
      "cost formula",
      "calculate cost",
    ],

    response: `Tokens are units of text processed by a language model. 🧩

Input tokens include information sent to the model, such as instructions, questions and context.

Output tokens are generated by the model in its response.

A basic monthly cost estimate is:

Monthly input tokens =
Monthly requests × Average input tokens

Monthly output tokens =
Monthly requests × Average output tokens

Estimated cost =
(Input tokens ÷ 1,000,000 × Input price)
+
(Output tokens ÷ 1,000,000 × Output price)

This assumes prices are expressed per million tokens.

TokenWise's calculation engine handles applicable optimization strategies separately.

Use the Optimizer for workload-specific calculations.`,
  },

  {
    id: "providers",

    keywords: [
      "providers",
      "supported models",
      "openai",
      "anthropic",
      "gemini",
      "google",
      "mistral",
      "deepseek",
      "groq",
    ],

    response: `TokenWise is designed to compare models across six provider categories. 🌐

• OpenAI
• Anthropic
• Google Gemini
• Mistral AI
• DeepSeek
• Groq-hosted models

Each provider has different pricing, capabilities and optimization support.

Model availability and pricing can change over time.

Refer to the TokenWise Methodology page and verified provider pricing sources for catalog details.

I don't retrieve live provider prices in demo mode.`,
  },

  {
    id: "pricing",

    keywords: [
      "latest pricing",
      "current pricing",
      "live pricing",
      "price per million",
      "pricing sources",
      "model pricing",
      "how much does",
    ],

    response: `LLM pricing changes frequently, so verified information is important. 🔍

TokenWise is designed to use documented provider pricing sources and catalog verification dates.

When comparing prices, check:

• Standard input-token pricing
• Output-token pricing
• Cached-input pricing
• Batch-processing pricing
• Model availability
• Applicable usage restrictions

I don't have access to live pricing in demo mode.

Visit the Methodology page for pricing-source information and verification details.`,
  },

  {
    id: "privacy",

    keywords: [
      "privacy",
      "api key",
      "password",
      "sensitive data",
      "personal information",
      "data security",
      "chat storage",
    ],

    response: `Your privacy matters. 🛡️

In local demo mode, my response engine processes messages inside your browser without sending them to an external AI service.

Please avoid sharing:

• API keys
• Passwords
• Access tokens
• Confidential documents
• Personal or customer information

Refer to TokenWise's Privacy page for information about the wider application's data handling.`,
  },
];

/* ====================================================== */
/* GENERAL RESPONSES                                      */
/* ====================================================== */

const GREETING_RESPONSE = `Hey there! 👋

I'm Toki, your TokenWise AI Buddy.

I can help you explore model selection, prompt caching, batch processing, smart routing and AI cost optimization.

What would you like to learn today?`;

const THANK_YOU_RESPONSE = `You're welcome! 💚

Every token counts.

Whenever you're ready, explore the TokenWise Optimizer to estimate your potential AI cost savings.`;

const FALLBACK_RESPONSE = `I'm still learning how to help you make every token count! 🤖

In local demo mode, I can answer predefined questions about:

• LLM cost optimization
• Model selection
• Prompt caching
• Batch processing
• Smart routing
• Committed capacity
• Token usage
• Optimization reports
• Provider pricing sources

Try asking: "How can prompt caching reduce my costs?"

For workload-specific estimates, use the TokenWise Optimizer.`;

/* ====================================================== */
/* TEXT NORMALIZATION                                     */
/* ====================================================== */

const normalizeText = (text: string): string => {
  return text
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

/* ====================================================== */
/* KEYWORD MATCHING                                       */
/* ====================================================== */

const containsKeyword = (
  message: string,
  keyword: string
): boolean => {
  const normalizedKeyword = normalizeText(keyword);

  if (!normalizedKeyword) return false;

  return ` ${message} `.includes(
    ` ${normalizedKeyword} `
  );
};

const getMatchScore = (
  message: string,
  keywords: string[]
): number => {
  return keywords.reduce((score, keyword) => {
    if (!containsKeyword(message, keyword)) {
      return score;
    }

    const wordCount =
      normalizeText(keyword).split(" ").length;

    return score + wordCount * wordCount;
  }, 0);
};

const findBestMatch = (
  message: string
): KnowledgeEntry | null => {
  let bestMatch: KnowledgeEntry | null = null;
  let highestScore = 0;

  for (const entry of KNOWLEDGE_BASE) {
    const score = getMatchScore(
      message,
      entry.keywords
    );

    if (score > highestScore) {
      highestScore = score;
      bestMatch = entry;
    }
  }

  return bestMatch;
};

/* ====================================================== */
/* CONVERSATION CONTEXT                                   */
/* ====================================================== */

const FOLLOW_UP_PATTERNS = [
  "tell me more",
  "explain more",
  "more details",
  "give me an example",
  "how does it work",
  "can you explain",
  "explain that",
];

const getPreviousTopic = (
  request: TokiChatRequest
): KnowledgeEntry | null => {
  const previousMessages = request.messages
    .slice(0, -1)
    .filter((message) => message.role === "user")
    .reverse();

  for (const message of previousMessages) {
    const match = findBestMatch(
      normalizeText(message.content)
    );

    if (match) {
      return match;
    }
  }

  return null;
};

/* ====================================================== */
/* RESPONSE GENERATOR                                     */
/* ====================================================== */

const generateLocalReply = (
  request: TokiChatRequest
): string => {
  const latestMessage =
    request.messages[request.messages.length - 1];

  if (!latestMessage) {
    return GREETING_RESPONSE;
  }

  const message = normalizeText(
    latestMessage.content
  );

  const match = findBestMatch(message);

  if (match) {
    return match.response;
  }

  if (
    FOLLOW_UP_PATTERNS.some((pattern) =>
      containsKeyword(message, pattern)
    )
  ) {
    const previousTopic = getPreviousTopic(request);

    if (previousTopic) {
      return `Here's a recap of that topic:\n\n${previousTopic.response}`;
    }
  }

  if (
    /^(hi|hello|hey|good morning|good evening|good afternoon)( toki)?$/.test(
      message
    )
  ) {
    return GREETING_RESPONSE;
  }

  if (
    /^(thanks|thank you|thank you toki|thanks toki|great|awesome|cool)$/.test(
      message
    )
  ) {
    return THANK_YOU_RESPONSE;
  }

  return FALLBACK_RESPONSE;
};

/* ====================================================== */
/* REQUEST VALIDATION                                     */
/* ====================================================== */

const validateRequest = (
  request: TokiChatRequest
): void => {
  if (
    !request ||
    !Array.isArray(request.messages)
  ) {
    throw new Error("Invalid conversation request.");
  }

  if (request.messages.length === 0) {
    throw new Error("Please enter a message.");
  }

  if (
    request.messages.length > MAX_HISTORY_MESSAGES
  ) {
    throw new Error(
      "Conversation limit reached. Please start a new conversation."
    );
  }

  for (const message of request.messages) {
    if (
      !message ||
      !["user", "assistant"].includes(message.role) ||
      typeof message.content !== "string" ||
      !message.content.trim()
    ) {
      throw new Error(
        "Invalid conversation message."
      );
    }

    if (
      message.role === "user" &&
      message.content.length > TOKI_INPUT_LIMIT
    ) {
      throw new Error(
        `Messages cannot exceed ${TOKI_INPUT_LIMIT} characters.`
      );
    }
  }

  const latestMessage =
    request.messages[request.messages.length - 1];

  if (latestMessage.role !== "user") {
    throw new Error(
      "The latest message must be a user message."
    );
  }
};

/* ====================================================== */
/* ABORTABLE RESPONSE DELAY                               */
/* ====================================================== */

const delay = (
  milliseconds: number,
  signal?: AbortSignal
): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(
        new DOMException(
          "Request cancelled.",
          "AbortError"
        )
      );

      return;
    }

    const handleAbort = () => {
      clearTimeout(timeout);

      signal?.removeEventListener(
        "abort",
        handleAbort
      );

      reject(
        new DOMException(
          "Request cancelled.",
          "AbortError"
        )
      );
    };

    const timeout = setTimeout(() => {
      signal?.removeEventListener(
        "abort",
        handleAbort
      );

      resolve();
    }, milliseconds);

    signal?.addEventListener(
      "abort",
      handleAbort,
      { once: true }
    );
  });
};

/* ====================================================== */
/* PUBLIC CHAT SERVICE                                    */
/* ====================================================== */

export const sendTokiMessage = async (
  request: TokiChatRequest,
  signal?: AbortSignal
): Promise<TokiChatResponse> => {
  validateRequest(request);

  await delay(RESPONSE_DELAY, signal);

  const reply = generateLocalReply(request);

  return { reply };
};

/* ====================================================== */
/* SERVICE CONFIGURATION                                  */
/* ====================================================== */

export const TOKI_SERVICE_CONFIG = {
  mode: "demo",
  responseDelay: RESPONSE_DELAY,
  maxHistoryMessages: MAX_HISTORY_MESSAGES,
  maxInputLength: TOKI_INPUT_LIMIT,
  requiresApiKey: false,
  usesExternalAI: false,
} as const;

/* ====================================================== */
/* DEFAULT EXPORT                                         */
/* ====================================================== */

const tokiService = {
  sendMessage: sendTokiMessage,
  config: TOKI_SERVICE_CONFIG,
};

export default tokiService;