# Model quality tiers

This catalog is a transparent planning aid, not an equivalence claim. The tier labels are TokenWise's subjective grouping of vendor descriptions and public evaluation evidence checked **2026-12-16**. Public scores use different prompts, harnesses, reasoning settings, sample sets, and vendors; they are not directly comparable. A tier does not guarantee quality on a team's production task.

The engine filters candidates using these explicit rules:

- **Must stay frontier**: only `frontier` models can be the recommended base or receive routed traffic.
- **Good enough is fine**: `frontier` and `strong` candidates are eligible.
- **Cheapest that works**: all three tiers are eligible.

Model-to-task coverage is also explicitly listed in `src/lib/pricing/quality.ts`. Coverage means the public material supports evaluating the model for that task family; it is not a quality guarantee. Models without direct task-specific results should be tested on representative prompts and scored against the team's acceptance criteria before deployment.

## Assessments and evidence

| Model | Tier | Task coverage used by engine | Evidence and basis | Trade-off / limitation |
| --- | --- | --- | --- | --- |
| GPT-6.3 Astra | Frontier | All six task families | [Model announcement](https://openai.com/index/introducing-gpt-6-3-astra/), [API model card](https://developers.openai.com/api/docs/models/gpt-6.3-astra); OpenAI reports high coding and agent evaluation results. | Highest OpenAI rate in this catalog; vendor-selected harnesses do not predict this workload. |
| GPT-6.2 Sol | Strong | All six | [OpenAI model comparison](https://openai.com/index/introducing-gpt-6-2-astra-sol/), [API model docs](https://developers.openai.com/api/docs/models); positioned for everyday work and agents. | Less evidence on hardest open-ended tasks than Astra. |
| GPT-6.1 Terra | Strong | Chat, classification/extraction, summarisation, RAG/Q&A | [OpenAI model docs](https://developers.openai.com/api/docs/models); positioned for efficient visual reasoning, computer use, and writing. | No comparable result was found for all six tasks. |
| GPT-6 Luna | Efficient | Chat, classification/extraction, summarisation, RAG/Q&A | [OpenAI model comparison](https://openai.com/index/introducing-gpt-6-sol-and-luna/); positioned for cost-sensitive volume. | Validate complex reasoning and code generation locally. |
| Claude Opus 5.5 | Frontier | All six | [Anthropic model page](https://www.anthropic.com/claude-opus-5-5), [model overview](https://platform.claude.com/docs/en/models/overview); vendor reports agentic coding and knowledge-work results. | High cost; Anthropic's effort settings and harnesses are specific to its tests. |
| Claude Sonnet 5.5 | Strong | All six | [Anthropic model page](https://www.anthropic.com/claude-sonnet-5-5); vendor reports coding, knowledge-work, and agent results. | Anthropic positions Opus for more complex open-ended work. |
| Claude Haiku 5.5 | Efficient | Chat, classification/extraction, summarisation, RAG/Q&A | [Anthropic model page](https://www.anthropic.com/claude-haiku-5-5); positioned for high-volume classification, extraction, and routing. | Not assessed for agentic or code-generation candidates by this catalog. |
| Gemini 4 Carbon | Frontier | All six | [Google DeepMind model comparisons](https://deepmind.google/models/), [Carbon API card](https://aistudio.google.com/models/carbon); Google publishes coding, reasoning, agent, and long-context evaluations. | Vendor scores/harnesses are not quality guarantees. |
| Gemini 4 Neon | Strong | All six | [Google DeepMind model comparisons](https://deepmind.google/models/); published reasoning, coding, and long-context evidence. | Performance depends on task and reasoning settings. |
| Gemini 4 Hydrogen | Efficient | Chat, classification/extraction, summarisation, RAG/Q&A | [Hydrogen API card](https://aistudio.google.com/models/hydrogen); positioned for efficiency and high-volume tasks. | No engine recommendation for code generation or agentic tasks. |
| Mistral Large 4 | Frontier | All six | [Mistral Large 4 release](https://mistral.ai/news/mistral-large-4/), [model comparison](https://docs.mistral.ai/inference/model-selection); Mistral reports coding-agent and automation benchmarks and calls it most capable. | Preview/benchmark harnesses may not transfer to production. |
| Mistral Small 4 | Strong | All six | [Mistral Small 4 release](https://mistral.ai/news/mistral-small-4/); unified instruct, reasoning, and coding model. | No directly comparable result for every task family. |
| Ministral 3 3B | Efficient | Chat, classification/extraction, summarisation | [Mistral model page](https://docs.mistral.ai/models/ministral-3-3b); described as a small efficient text/vision model. | Small capacity can constrain complex reasoning; validate locally. |
| DeepSeek V4 Pro | Frontier | All six | [DeepSeek V4 updates](https://api-docs.deepseek.com/updates/); API docs report agent, coding, and reasoning evaluations. | Confirm live model version and billing rates before production estimates. |
| DeepSeek Flash | Strong | All six | [DeepSeek API pricing/model card](https://api-docs.deepseek.com/quick_start/pricing/), [updates and evaluations](https://api-docs.deepseek.com/updates/); current Flash version includes reported code-agent results. | Provider-specific results; not equivalent to Pro on every task. |
| GPT-OSS 120B (Groq) | Strong | All six | [Groq model card](https://console.groq.com/docs/model/openai/gpt-oss-120b) reports MMLU and SWE-Bench and documents tool capabilities. | Open-weight scores do not establish equivalence to frontier proprietary models. |
| Llama 3.3 70B (Groq) | Strong | All six | [Groq production models](https://console.groq.com/docs/models) documents the hosted model and context. | Enterprise/contact-sales pricing prevents cost recommendations until a price is supplied. |
| GPT-OSS 20B (Groq) | Efficient | Chat, classification/extraction, summarisation | [Groq production models](https://console.groq.com/docs/models); model supports production text generation. | Smaller model; no candidate for code or multi-step agent tasks. |

## How to use these tiers

Use a representative holdout set to compare task success, factuality, safety, latency, and escalation rates before switching a production workload. Record your model versions, prompts, and evaluation settings. A model's general leaderboard position is only a starting point; TokenWise does not claim equal capability or guaranteed savings without quality loss.
