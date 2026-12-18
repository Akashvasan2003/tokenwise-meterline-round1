# Model catalog notes

`src/lib/models/catalog.ts` is the centralized typed identity/availability list; `src/lib/pricing/catalog.ts` is the dated USD price and pricing-rule catalog. Both were checked against linked official sources on **2026-12-18**. See `PRICING_SOURCES.md` for rates and limitations.

## Current candidate coverage

- OpenAI: GPT-6.3 Astra (flagship), GPT-6.2 Sol and GPT-6.1 Terra (mid), GPT-6 Luna (smallest practical).
- Anthropic: Claude Opus 5.5, Sonnet 5.5, and Haiku 5.5.
- Google Gemini: Gemini 4 Carbon, Neon, and Hydrogen.
- Mistral: Mistral Large 4, Small 4, and Ministral 3 3B.
- DeepSeek: V4 Pro and V4.1 Flash. The official API pricing list exposes two API IDs; there is no separately priced mid-tier candidate, so none is invented.
- Groq-hosted open-weight: GPT-OSS 120B (flagship), Qwen 3.8 27B (mid, preview), and GPT-OSS 20B (smallest practical). Deprecated Llama 3.3 70B remains only to identify old saved drafts; it is disabled for new selection and has no recommendation price.

## Official sources

- OpenAI: https://developers.openai.com/api/docs/models and https://developers.openai.com/api/docs/pricing
- Anthropic: https://platform.claude.com/docs/en/models/overview and https://platform.claude.com/docs/en/about-claude/pricing
- Gemini: https://aistudio.google.com/docs/models and https://aistudio.google.com/docs/pricing
- Mistral: https://docs.mistral.ai/inference/model-selection and https://docs.mistral.ai/inference/pricing
- DeepSeek: https://api-docs.deepseek.com/api/list-models/ and https://api-docs.deepseek.com/quick_start/pricing/
- Groq: https://console.groq.com/docs/models and model-specific links in `PRICING_SOURCES.md`.

A catalog price is a reproducible snapshot, not a quote. Context bands, regions, cache behavior, batch eligibility, time-of-day rates, modalities, tools, taxes, and contracts can affect invoices. Recheck before publishing a new catalog version.
