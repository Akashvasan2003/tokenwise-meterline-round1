# Model catalog notes

The centralized catalog is `src/lib/models/catalog.ts`. Public standard API token prices are stored in USD per million input/output tokens, with a source URL on every model. Rates were checked on 2026-12-16. Recheck before using them in any estimate or report; vendor rates, aliases, and model availability change.

## Selection coverage

- OpenAI: GPT-6.3 Astra (flagship), GPT-6.2 Sol (mid), GPT-6 Luna (smallest).
- Anthropic: Claude Opus 5.5, Sonnet 5.5, and Haiku 5.5. Haiku's listed standard rate is for prompts up to 100K input tokens; its higher-context rate differs.
- Google Gemini: Gemini 4 Carbon, Neon, and Hydrogen.
- Mistral: Mistral Large 4, Small 4, and Ministral 3 3B.
- DeepSeek: DeepSeek V4 Pro and V4.1 Flash. DeepSeek's current public model list exposes only these two API model IDs; Flash is its smallest practical option. The catalog intentionally does not invent a separate mid-tier model.
- Groq-hosted open-weight: GPT OSS 120B, Llama 3.3 70B Versatile, and GPT OSS 20B. Groq lists the Llama enterprise models as contact-sales rather than public per-token rates, so their price fields are null.

## Official sources

- [OpenAI models](https://platform.openai.com/docs/models) and [OpenAI API pricing](https://platform.openai.com/pricing)
- [Anthropic models](https://platform.claude.com/docs/en/models/overview) and [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- [Gemini models](https://aistudio.google.com/docs/models) and [Gemini API pricing](https://aistudio.google.com/docs/pricing)
- [Mistral inference docs](https://docs.mistral.ai/inference) and [Mistral pricing](https://docs.mistral.ai/inference/pricing)
- [DeepSeek model list](https://api-docs.deepseek.com/api/list-models/) and [DeepSeek models and pricing](https://api-docs.deepseek.com/quick_start/pricing/)
- [Groq supported models and pricing](https://console.groq.com/docs/models)

The catalog records standard on-demand rates. It does not account for batch, prompt caching, context-length price bands, regional uplifts, peak/off-peak rates, tools, taxes, or contract discounts. DeepSeek's catalog uses peak rates; Anthropic Haiku uses the <=100K input rate. A future estimator must surface those caveats and revalidate current prices.
