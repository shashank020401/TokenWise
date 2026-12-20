# TokenWise — Pricing sources

Snapshot: **2026-12-19** | Version: **2026-12-19.1**

All figures below are USD per million **text** tokens for the stated provider hosting API. The rates are from public provider documentation, not account-specific quotes. Base rates are short-context where applicable. Null / — is unverified or unavailable, never zero.

| Provider | Model / API ID | Input | Output | Cache read | Batch input | Batch output | Official pricing |
|---|---|---:|---:|---:|---:|---:|---|
| openai | GPT-6.3 Astra (`gpt-6.3-astra`) | 8 | 40 | 0.4 | 4 | 20 | [Source](https://developers.openai.com/api/docs/pricing) |
| openai | GPT-6.2 Sol (`gpt-6.2-sol`) | 2 | 10 | 0.1 | 1 | 5 | [Source](https://developers.openai.com/api/docs/pricing) |
| openai | GPT-6 Luna (`gpt-6-luna`) | 0.1 | 0.5 | 0.01 | 0.05 | 0.25 | [Source](https://developers.openai.com/api/docs/pricing) |
| anthropic | Claude Fable 5.2 (`claude-fable-5-2`) | 8 | 40 | 0.2 | 4 | 20 | [Source](https://platform.claude.com/docs/en/about-claude/pricing) |
| anthropic | Claude Opus 5.5 (`claude-opus-5-5`) | 4 | 20 | 0.2 | 2 | 10 | [Source](https://platform.claude.com/docs/en/about-claude/pricing) |
| anthropic | Claude Sonnet 5.5 (`claude-sonnet-5-5`) | 2 | 10 | 0.1 | 1 | 5 | [Source](https://platform.claude.com/docs/en/about-claude/pricing) |
| anthropic | Claude Haiku 5.5 (`claude-haiku-5-5`) | 0.1 | 0.5 | 0.01 | 0.05 | 0.25 | [Source](https://platform.claude.com/docs/en/about-claude/pricing) |
| google | Gemini Carbon (`gemini-4-carbon`) | 4 | 20 | 0.2 | 2 | 10 | [Source](https://aistudio.google.com/docs/pricing#gemini-4-carbon) |
| google | Gemini Neon (`gemini-4-neon`) | 3 | 15 | 0.15 | 1.5 | 7.5 | [Source](https://aistudio.google.com/docs/pricing#gemini-4-neon) |
| google | Gemini Hydrogen (`gemini-4-hydrogen`) | 1.5 | 7.5 | 0.075 | 0.75 | 3.75 | [Source](https://aistudio.google.com/docs/pricing#gemini-4-hydrogen) |
| google | Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`) | 0.3 | 2.5 | 0.03 | 0.15 | 1.25 | [Source](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite) |
| mistral | Mistral Large 4 (`mistral-large`) | 0.7 | 2.1 | 0.07 | 0.35 | 1.05 | [Source](https://docs.mistral.ai/inference/pricing) |
| mistral | Mistral Small 4 (`mistral-small-2603`) | 0.15 | 0.6 | — | 0.075 | 0.3 | [Source](https://docs.mistral.ai/inference/pricing) |
| mistral | Ministral 3 3B (`ministral-3b-2512`) | 0.1 | 0.1 | — | 0.05 | 0.05 | [Source](https://docs.mistral.ai/inference/pricing) |
| deepseek | DeepSeek V4 Pro (`deepseek-v4-pro`) | 1.32 | 3.96 | 0.044 | — | — | [Source](https://api-docs.deepseek.com/quick_start/pricing/) |
| deepseek | DeepSeek V4.1 Flash (`deepseek-flash`) | 0.3 | 1.2 | 0.006 | — | — | [Source](https://api-docs.deepseek.com/quick_start/pricing/) |
| groq | GPT-OSS 120B (Groq) (`openai/gpt-oss-120b`) | 0.33 | 0.71 | 0.17 | 0.165 | 0.355 | [Source](https://console.groq.com/docs/model/openai/gpt-oss-120b) |
| groq | GPT-OSS 20B (Groq) (`openai/gpt-oss-20b`) | 0.17 | 0.36 | 0.09 | 0.085 | 0.18 | [Source](https://console.groq.com/docs/model/openai/gpt-oss-20b) |

## Billing rules by model

### GPT-6.3 Astra

- Short rates apply at or below 272,000 input tokens; long rates apply to the full request above that threshold.
- Standard global text rates; includes neither priority nor regional uplift. Cache writes replace base input. Batch/cache stacking not modeled.
- Standard cache writes: 30 min: $10 per million tokens; 720 min: $20 per million tokens.
- Above 272,000 input tokens, apply the following rates to the entire request (input/output/cache read/batch input/batch output): 16, 60, 0.8, 8, 30.
- Long-context cache writes: 30 min: $20 per million tokens; 720 min: $40 per million tokens.

### GPT-6.2 Sol

- Short rates apply at or below 272,000 input tokens; long rates apply to the full request above that threshold.
- Standard global text rates; includes neither priority nor regional uplift. Cache writes replace base input. Batch/cache stacking not modeled.
- Standard cache writes: 30 min: $2.5 per million tokens; 720 min: $5 per million tokens.
- Above 272,000 input tokens, apply the following rates to the entire request (input/output/cache read/batch input/batch output): 4, 15, 0.2, 2, 7.5.
- Long-context cache writes: 30 min: $5 per million tokens; 720 min: $10 per million tokens.

### GPT-6 Luna

- Short rates apply at or below 272,000 input tokens; long rates apply to the full request above that threshold.
- Standard global text rates; includes neither priority nor regional uplift. Cache writes replace base input. Batch/cache stacking not modeled.
- Standard cache writes: 30 min: $0.125 per million tokens; 720 min: $0.25 per million tokens.
- Above 272,000 input tokens, apply the following rates to the entire request (input/output/cache read/batch input/batch output): 0.2, 0.75, 0.02, 0.1, 0.375.
- Long-context cache writes: 30 min: $0.25 per million tokens; 720 min: $0.5 per million tokens.

### Claude Fable 5.2

- Global Claude API text rates. Cache writes replace base input; cache reads and writes count toward prompt length. Batch/cache stacking not modeled.
- Standard cache writes: 5 min: $10 per million tokens; 60 min: $16 per million tokens.

### Claude Opus 5.5

- Global Claude API text rates. Cache writes replace base input; cache reads and writes count toward prompt length. Batch/cache stacking not modeled.
- Standard cache writes: 5 min: $5 per million tokens; 60 min: $8 per million tokens.

### Claude Sonnet 5.5

- Global Claude API text rates. Cache writes replace base input; cache reads and writes count toward prompt length. Batch/cache stacking not modeled.
- Standard cache writes: 5 min: $2.5 per million tokens; 60 min: $4 per million tokens.

### Claude Haiku 5.5

- Global Claude API text rates. Cache writes replace base input; cache reads and writes count toward prompt length. Batch/cache stacking not modeled.
- Standard cache writes: 5 min: $0.125 per million tokens; 60 min: $0.2 per million tokens.
- Above 100,000 input tokens, apply the following rates to the entire request (input/output/cache read/batch input/batch output): 0.5, 2.5, 0.05, 0.25, 1.25.
- Long-context cache writes: 5 min: $0.625 per million tokens; 60 min: $1 per million tokens.

### Gemini Carbon

- Paid Gemini API text rates, output includes thinking tokens.
- Batch/cache stacking not modeled.
- Implicit caching only. Google announces paid cache writes on Gemini 4 from 2027-01-12; refresh this record before that date.

### Gemini Neon

- Paid Gemini API text rates, output includes thinking tokens.
- Batch/cache stacking not modeled.
- Implicit caching only. Google announces paid cache writes on Gemini 4 from 2027-01-12; refresh this record before that date.

### Gemini Hydrogen

- Paid Gemini API text rates, output includes thinking tokens.
- Batch/cache stacking not modeled.
- Implicit caching only. Google announces paid cache writes on Gemini 4 from 2027-01-12; refresh this record before that date.

### Gemini 3.5 Flash-Lite

- Paid Gemini API text rates, output includes thinking tokens.
- Batch/cache stacking not modeled.
- Explicit cache storage is charged separately. Do not assume a cache-hit discount without accounting for storage.
- Explicit cache storage: $1 per million tokens per hour.

### Mistral Large 4

- Global standard text prices; regional inference may cost extra.
- Batch rates use the documented 50% reduction. Cache write details are not modeled; no automatic cache recommendation.
- [Batch documentation](https://docs.mistral.ai/inference/batch-processing).

### Mistral Small 4

- Global standard text prices; regional inference may cost extra.
- Batch rates use the documented 50% reduction. Cache write details are not modeled; no automatic cache recommendation.
- [Batch documentation](https://docs.mistral.ai/inference/batch-processing).

### Ministral 3 3B

- Global standard text prices; regional inference may cost extra.
- Batch rates use the documented 50% reduction. Cache write details are not modeled; no automatic cache recommendation.
- [Batch documentation](https://docs.mistral.ai/inference/batch-processing).

### DeepSeek V4 Pro

- Peak prices used as conservative estimates; published off-peak rates are 50% of peak.
- Two distinct currently priced models; retired aliases are excluded. Batch not verified.

### DeepSeek V4.1 Flash

- Peak prices used as conservative estimates; published off-peak rates are 50% of peak.
- Two distinct currently priced models; retired aliases are excluded. Batch not verified.

### GPT-OSS 120B (Groq)

- Groq-hosted rates, not OpenAI direct API rates.
- Batch is half of standard and explicitly does not stack with prompt caching.
- [Batch documentation](https://console.groq.com/docs/batch).

### GPT-OSS 20B (Groq)

- Groq-hosted rates, not OpenAI direct API rates.
- Batch is half of standard and explicitly does not stack with prompt caching.
- [Batch documentation](https://console.groq.com/docs/batch).

## Coverage and caveats

- DeepSeek direct API: two distinct currently priced models. Retired aliases resolve to Flash and are not separate options. Peak pricing avoids relying on time-dependent discounts.
- Groq: two publicly priced production general-purpose text models; preview-only, moderation-only, and quote-priced enterprise options are excluded.
- Other providers have additional active models; this is a selected catalog, not their full inventory.
- Do not combine cache discounts with batch discounts automatically. Write fees and explicit storage must be included if modeled. The base snapshot is not a complete billing engine.
- The next cost-engine step must use the request-level rate schedule, handle variable prompt lengths conservatively, and account for billed thinking tokens. Tool fees, quotas, off-peak rates, taxes, image/audio input, subscriptions, regional/premium/contract prices and negotiated discounts are outside this base catalog.
- Reverify before submission and before any production use. Gemini 4 cache-writing rules are scheduled to change January 12, 2027.

## B09 — Workload intake API pricing and spending guard

Pricing review date used in B09: **2026-12-20**. These figures document
the frozen B09 implementation; they are not a fresh price verification.

| Item | Configured value |
|---|---|
| Model | `gemini-3.5-flash-lite` |
| Standard input per million text tokens | $0.30 |
| Standard output per million text tokens (including billed thinking) | $2.50 |
| Assignment daily ceiling | $5.00 |
| Guarded daily ledger limit | $4.50 |
| Reservation before each request | $0.70 |
| Maximum description length | 4,000 characters |
| Requested maximum output | 8,192 tokens |
| Provider timeout | 15,000 ms |
| Maximum extracted workloads | 5 |
| Retries | None |
| Price freshness window | 7 days |

Official documentation links recorded in B09:

- [Gemini pricing](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite)
- [Gemini model specifications](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite)
- [GenerateContent REST API](https://ai.google.dev/api/generate-content)
- [Structured output](https://ai.google.dev/gemini-api/docs/structured-output)

### Budget accounting

The B09 implementation uses integer microdollars and the existing shared
PostgreSQL database. A request must reserve funds before calling Gemini.

Conservative reservation bound, based on the model limits frozen in B09:

```text
(1,048,576 × $0.30 + 2 × 65,536 × $2.50) / 1,000,000
= $0.6422528
Reservation = $0.70
```

Successful requests with validated usage metadata are settled at the modeled
standard text cost plus 10%, rounded up to the next microdollar. Timeouts,
unknown usage, and failed settlements retain the conservative reservation.
No provider call is made when a reservation cannot be obtained.

The $4.50 ledger limit leaves $0.50 below the assignment ceiling, but it is
not a guarantee of the overall provider invoice. Other callers (including
Toki), separate databases, taxes, changed rates, non-text billing and
provider billing-date differences are outside this guard. Use a dedicated
project/key or a common guarded service for all callers.

These values are fixed in `server/src/config/intakeConfig.ts` in B09.
Environment variables such as AI_DAILY_BUDGET_USD do not override
them in this implementation. Intake remains disabled until integration
and verification. Verify pricing and model limits before enabling and
whenever the seven-day freshness window expires; do not simply change
the review date.

The B09 intake bill is separate from estimated customer workload costs.
Gemini extracts draft values; the deterministic cost engine computes
baseline and optimized costs using the model catalog.
