# Official pricing source audit

Catalog version: `2026-12-18`. All numeric token prices in `src/lib/pricing/catalog.ts` are USD per 1,000,000 text tokens unless stated otherwise. The catalog records both standard and documented discounts; `null` represents missing or unsupported public data. Prices are a dated public list-price snapshot, not a bill forecast. Confirm account tier, region, request modality, context band, and current rate card before using a report for a purchase decision.

| Provider | Official pricing/model source | Checked | Coverage and rule used |
|---|---|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing and https://developers.openai.com/api/docs/models/gpt-6.3-astra | 2026-12-18 | GPT-6.3 Astra, GPT-6.2 Sol, GPT-6.1 Terra, GPT-6 Luna; standard, cached input, cache writes, batch, and published long-context tiers. Above 272,000 input tokens, long-context rates apply to the whole request. |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing and https://platform.claude.com/docs/en/build-with-claude/batch-processing | 2026-12-18 | Claude Opus 5.5, Sonnet 5.5, Haiku 5.5; standard, cache reads/writes, and batch. Haiku changes price above 100,000 input tokens. Cache and batch discounts are documented as stackable. |
| Google Gemini | https://aistudio.google.com/docs/pricing, https://aistudio.google.com/docs/caching, https://aistudio.google.com/docs/batch-api | 2026-12-18 | Gemini 4 Carbon, Neon, Hydrogen; paid-tier standard, implicit cached-input, and 50% batch rates. As of the check date cache-write charges are not active; Google announces a 2027-01-12 change, excluded from this snapshot. |
| Mistral | https://docs.mistral.ai/inference/pricing, https://docs.mistral.ai/inference/batch-processing, https://docs.mistral.ai/inference/conversations/advanced/prompt-caching | 2026-12-18 | Large 4, Small 4, Ministral 3 3B; standard and only explicitly published cached-input rates. Batch is 50% off. Cache/batch stacking is not documented, so the engine uses separate request cohorts. |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ and https://api-docs.deepseek.com/updates/ | 2026-12-18 | `deepseek-v4-pro` and `deepseek-flash`; peak standard and cache-hit rates. Off-peak rates are documented but not blended into estimates. No batch discount is published. |
| Groq | https://console.groq.com/docs/models and model cards linked below | 2026-12-18 | GPT-OSS 120B, GPT-OSS 20B and Qwen 3.8 27B preview. Llama 3.3 70B is deprecated for developer-tier use and is retained only to recognize old drafts. |

## Groq model-level audit

- GPT-OSS 120B: https://console.groq.com/docs/model/openai/gpt-oss-120b — $0.33 input, $0.71 output, $0.17 cached input per MTok. The current supported-model list and model card agree. Batch is 50% off; cache and batch discounts do not stack. Cache hits are automatic and best effort; the model-dependent minimum ranges from 128–1,024 tokens, so the engine conservatively uses 1,024.
- GPT-OSS 20B: https://console.groq.com/docs/model/openai/gpt-oss-20b — $0.17/$0.36 input/output and $0.09 cached input per MTok. Batch is 50% off and does not stack with caching.
- Qwen 3.8 27B: https://console.groq.com/docs/model/qwen/qwen3.8-27b — preview, $0.80/$4.00 per MTok. It is absent from Groq's currently supported batch and prompt-cache model lists, so those levers are unavailable. Preview status means availability can change.
- Supported batch models/rules: https://console.groq.com/docs/batch. Cache model list, discount and minimum behavior: https://console.groq.com/docs/prompt-caching. Deprecations: https://console.groq.com/docs/deprecations.

## Interpretation limits

- Catalog values are USD and text-token rates. Audio, image, tool, search, storage, and other per-use charges are excluded.
- DeepSeek estimates use peak rates, not an assumed daily mix. Off-peak rates vary by UTC schedule and holidays.
- Warm-cache estimates assume every eligible repeated prefix meets the model threshold and hits cache; cache writes, refresh, and misses are not modeled. Treat them as an upper-bound scenario.
- A provider's public discount is used only for models and request cohorts where the source documents eligibility. `null` is not a zero price.
- `PRICING_VERSION` must be advanced only after checking the official pages again. Model names and prices may change independently of this snapshot.
