# Token pricing sources

Pricing is versioned in `src/lib/pricing/catalog.ts`. All amounts are USD per 1,000,000 text tokens unless noted. Checked **2026-12-16**. This is a point-in-time public list-price snapshot; account, region, service tier, negotiated, tool, image, audio, thinking-token, and infrastructure charges may change an invoice.

## Official sources

| Provider | Exact official source | Date checked | Catalog coverage |
| --- | --- | --- | --- |
| OpenAI | https://developers.openai.com/api/docs/pricing | 2026-12-16 | Standard, short/long context, cached input, cache writes, and Batch API rates for GPT-6.3 Astra, GPT-6.2 Sol, GPT-6.1 Terra, and GPT-6 Luna. Astra applies long rates over 272,000 input tokens; the pricing page states to use Short up to 272,000 and Long above when available. |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-16 | Standard, cache reads/writes, and batch rates for Claude Opus 5.5, Sonnet 5.5, and Haiku 5.5. Haiku has a 100,000-input-token price boundary. Cache and batch discounts stack. |
| Anthropic batching | https://platform.claude.com/docs/en/build-with-claude/batch-processing | 2026-12-16 | Batch is 50% off and prompt-cache plus batch discounts may stack; actual cache hits in asynchronous batches are best effort. |
| Google Gemini | https://aistudio.google.com/docs/pricing | 2026-12-16 | Paid-tier standard, implicit cached input, and batch rates for Gemini 4 Carbon, Neon, and Hydrogen. Batch is 50% off. |
| Google caching | https://aistudio.google.com/docs/caching | 2026-12-16 | Implicit cache behavior and token minimums. The published 2027-01-12 cache-write change is future dated as of this snapshot and is not charged in this version. |
| Google batch | https://aistudio.google.com/docs/batch-api | 2026-12-16 | Batch API rules and 50% discount. |
| Mistral | https://docs.mistral.ai/inference/pricing | 2026-12-16 | Standard and cached input list prices for Large 4; standard for Small 4 and Ministral 3 3B. A dash in the provider table is represented as unavailable. Large 4 caching uses the documented 64-token block minimum. |
| Mistral batch | https://docs.mistral.ai/inference/batch-processing | 2026-12-16 | 50% discount on batch inference. The docs do not specify cache/batch stacking; engine uses one lever per request cohort. |
| Mistral caching | https://docs.mistral.ai/inference/conversations/advanced/prompt-caching | 2026-12-16 | Prompt caching behavior; model-specific public cached rates are used only where the pricing table states one. |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ | 2026-12-16 | Peak/off-peak input, output, cache-hit rates for `deepseek-v4-pro` and `deepseek-flash`. The engine assumes peak list rates, a conservative estimate; no batch discount is listed. |
| DeepSeek versions | https://api-docs.deepseek.com/updates/ | 2026-12-16 | Model version and availability notes for V4 Pro and Flash. The catalog uses the published API model names, not retired aliases. |
| Groq | https://console.groq.com/docs/models | 2026-12-16 | Per-token rates for Groq-hosted GPT-OSS 120B/20B; Llama 3.3 70B is contact-sales. |
| Groq GPT-OSS 120B | https://console.groq.com/docs/model/openai/gpt-oss-120b | 2026-12-16 | Model-specific input/output and cached input rates plus model details. |
| Groq caching | https://console.groq.com/docs/prompt-caching | 2026-12-16 | Supported models, automatic caching, 50% cached-input discount, best-effort cache hits. |
| Groq batch | https://console.groq.com/docs/batch | 2026-12-16 | Eligible models and 50% batch discount. Batch and cache discounts do not stack. |

## Catalog interpretation

- `null` means the official public source did not give a usable price or rule. The engine will not estimate it.
- The engine uses USD public list prices. DeepSeek uses peak pricing; off-peak rates are listed in the catalog note but not blended into a single workload estimate.
- Groq cache rates are exactly one half of the published input price, as specified by Groq's 50% cached-input discount. Batch rates are exactly one half of published token rates. These derived values are identified in model notes.
- Cache write and refresh charges are recorded when public values exist. The warm-cache scenario excludes writes/refreshes and assumes every indicated repeated-prefix token is a cache hit. Treat its result as an upper-bound opportunity, not a forecast.
- Provider rates can vary by context length. The catalog retains explicit long-context schedules where published; calculations use the per-request average input-token count to choose the schedule.
- Catalog prices are static and require a deliberate version bump and source review when refreshed. `PRICING_VERSION` is the checked date.
