# Model quality tiers

Checked **2026-12-18** against cited provider documentation and public evaluations. “Tier” and task coverage are TokenWise judgments. Provider benchmarks use different prompts, harnesses, and inference settings; they are not directly comparable and do not guarantee quality on a team's data. The matrix matches eligibility in `src/lib/pricing/quality.ts`.

Task key: Chat = chat; Extract = classification/extraction; Summary = summarisation; Code = code generation; RAG = RAG/Q&A; Agent = agentic/multi-step. A check means the evidence supports evaluating the model for that task family, not that equivalence has been established.

| Model | Tier | Chat | Extract | Summary | Code | RAG | Agent | Evidence and trade-off |
|---|---|---:|---:|---:|---:|---:|---:|---|
| GPT-6.3 Astra | Frontier | ? | ? | ? | ? | ? | ? | [Model](https://developers.openai.com/api/docs/models/gpt-6.3-astra), [launch](https://openai.com/index/introducing-gpt-6-3-astra/); high cost, tests do not predict your workload. |
| GPT-6.2 Sol | Strong | ? | ? | ? | ? | ? | ? | [Launch](https://openai.com/index/introducing-gpt-6-2-astra-sol/); everyday work and agents, less evidence for hardest tasks. |
| GPT-6.1 Terra | Strong | ? | ? | ? | — | ? | — | [Model docs](https://developers.openai.com/api/docs/models); code/agent excluded for lack of task evidence here. |
| GPT-6 Luna | Efficient | ? | ? | ? | — | ? | — | [Comparison](https://openai.com/index/introducing-gpt-6-sol-and-luna/); cost-sensitive positioning. |
| Claude Opus 5.5 | Frontier | ? | ? | ? | ? | ? | ? | [Model](https://www.anthropic.com/claude-opus-5-5); published agent results use vendor settings. |
| Claude Sonnet 5.5 | Strong | ? | ? | ? | ? | ? | ? | [Model](https://www.anthropic.com/claude-sonnet-5-5); no guaranteed parity with Opus. |
| Claude Haiku 5.5 | Efficient | ? | ? | ? | — | ? | — | [Model](https://www.anthropic.com/claude-haiku-5-5); high-volume positioning, not code/agent candidate here. |
| Gemini 4 Carbon | Frontier | ? | ? | ? | ? | ? | ? | [Comparisons](https://deepmind.google/models/), [API card](https://aistudio.google.com/docs/models/gemini-4-carbon); vendor scores are not guarantees. |
| Gemini 4 Neon | Strong | ? | ? | ? | ? | ? | ? | [Comparisons](https://deepmind.google/models/); performance depends on task and reasoning setting. |
| Gemini 4 Hydrogen | Efficient | ? | ? | ? | — | ? | — | [API card](https://aistudio.google.com/docs/models/gemini-4-hydrogen); code/agent excluded here. |
| Mistral Large 4 | Frontier | ? | ? | ? | ? | ? | ? | [Release](https://mistral.ai/news/mistral-large-4/), [selection](https://docs.mistral.ai/inference/model-selection); vendor benchmarks may not transfer. |
| Mistral Small 4 | Strong | ? | ? | ? | ? | ? | ? | [Release](https://mistral.ai/news/mistral-small-4/); no equal-performance claim across tasks. |
| Ministral 3 3B | Efficient | ? | ? | ? | — | — | — | [Model](https://docs.mistral.ai/models/ministral-3-3b); small model can constrain complex reasoning. |
| DeepSeek V4 Pro | Frontier | ? | ? | ? | ? | ? | ? | [Updates](https://api-docs.deepseek.com/updates/); check current model and price. |
| DeepSeek V4.1 Flash | Strong | ? | ? | ? | ? | ? | ? | [Pricing](https://api-docs.deepseek.com/quick_start/pricing/), [updates](https://api-docs.deepseek.com/updates/); provider results do not establish parity. |
| Groq GPT-OSS 120B | Strong | ? | ? | ? | ? | ? | ? | [Card](https://console.groq.com/docs/model/openai/gpt-oss-120b); open-weight scores do not establish frontier equivalence. |
| Groq Qwen 3.8 27B (preview) | Strong | ? | — | — | ? | — | ? | [Card](https://console.groq.com/docs/model/qwen/qwen3.8-27b); provider reports coding/reasoning/agent benchmarks, availability may change. |
| Groq GPT-OSS 20B | Efficient | ? | ? | ? | — | — | — | [Card](https://console.groq.com/docs/model/openai/gpt-oss-20b); code/agent excluded due smaller model scope. |

Groq Llama 3.3 70B Versatile is deprecated for developer-tier use; the listed shutdown date is 2026-08-16 ([deprecation list](https://console.groq.com/docs/deprecations)). It remains only to recognize old drafts and has no tier, price, or recommendation.

“Must stay frontier” filters to Frontier rows; “good enough” admits Frontier and Strong; “cheapest that works” admits all covered tiers. These are filters, not quality-equivalence proof. Evaluate on representative prompts and acceptance criteria before production changes.
