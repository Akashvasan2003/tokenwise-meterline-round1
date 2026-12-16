export const PROVIDERS = ["openai", "anthropic", "gemini", "mistral", "deepseek", "groq"] as const;
export type ProviderId = (typeof PROVIDERS)[number];
export type ModelTier = "flagship" | "mid" | "smallest";
export interface ModelInfo {
  id: string;
  name: string;
  provider: ProviderId;
  tier: ModelTier;
  inputUsdPerMillion: number | null;
  outputUsdPerMillion: number | null;
  contextWindowTokens: number | null;
  pricingNote?: string;
  modelDocsUrl: string;
  pricingUrl: string;
}

/** Public standard API rates in USD per 1M tokens. Reviewed 2026-12-16. */
export const MODEL_CATALOG = [
  { id: "gpt-6.3-astra", name: "GPT-6.3 Astra", provider: "openai", tier: "flagship", inputUsdPerMillion: 8, outputUsdPerMillion: 40, contextWindowTokens: null, modelDocsUrl: "https://platform.openai.com/docs/models", pricingUrl: "https://platform.openai.com/pricing" },
  { id: "gpt-6.2-sol", name: "GPT-6.2 Sol", provider: "openai", tier: "mid", inputUsdPerMillion: 2, outputUsdPerMillion: 10, contextWindowTokens: null, modelDocsUrl: "https://platform.openai.com/docs/models", pricingUrl: "https://platform.openai.com/pricing" },
  { id: "gpt-6-luna", name: "GPT-6 Luna", provider: "openai", tier: "smallest", inputUsdPerMillion: 0.1, outputUsdPerMillion: 0.5, contextWindowTokens: null, modelDocsUrl: "https://platform.openai.com/docs/models", pricingUrl: "https://platform.openai.com/pricing" },
  { id: "claude-opus-5-5", name: "Claude Opus 5.5", provider: "anthropic", tier: "flagship", inputUsdPerMillion: 4, outputUsdPerMillion: 20, contextWindowTokens: 1000000, modelDocsUrl: "https://platform.claude.com/docs/en/models/overview", pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing" },
  { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", provider: "anthropic", tier: "mid", inputUsdPerMillion: 2, outputUsdPerMillion: 10, contextWindowTokens: 1000000, modelDocsUrl: "https://platform.claude.com/docs/en/models/overview", pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing" },
  { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", provider: "anthropic", tier: "smallest", inputUsdPerMillion: 0.1, outputUsdPerMillion: 0.5, contextWindowTokens: 1000000, pricingNote: "Standard prompt rate up to 100K input tokens; higher input rate above 100K.", modelDocsUrl: "https://platform.claude.com/docs/en/models/overview", pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing" },
  { id: "gemini-4-carbon", name: "Gemini 4 Carbon", provider: "gemini", tier: "flagship", inputUsdPerMillion: 4, outputUsdPerMillion: 20, contextWindowTokens: 1000000, modelDocsUrl: "https://aistudio.google.com/docs/models", pricingUrl: "https://aistudio.google.com/docs/pricing#gemini-4-carbon" },
  { id: "gemini-4-neon", name: "Gemini 4 Neon", provider: "gemini", tier: "mid", inputUsdPerMillion: 3, outputUsdPerMillion: 15, contextWindowTokens: 1000000, modelDocsUrl: "https://aistudio.google.com/docs/models", pricingUrl: "https://aistudio.google.com/docs/pricing#gemini-4-neon" },
  { id: "gemini-4-hydrogen", name: "Gemini 4 Hydrogen", provider: "gemini", tier: "smallest", inputUsdPerMillion: 1.5, outputUsdPerMillion: 7.5, contextWindowTokens: 1000000, modelDocsUrl: "https://aistudio.google.com/docs/models", pricingUrl: "https://aistudio.google.com/docs/pricing#gemini-4-hydrogen" },
  { id: "mistral-large-4", name: "Mistral Large 4", provider: "mistral", tier: "flagship", inputUsdPerMillion: 0.7, outputUsdPerMillion: 2.1, contextWindowTokens: null, modelDocsUrl: "https://docs.mistral.ai/inference", pricingUrl: "https://docs.mistral.ai/inference/pricing" },
  { id: "mistral-small-4", name: "Mistral Small 4", provider: "mistral", tier: "mid", inputUsdPerMillion: 0.15, outputUsdPerMillion: 0.6, contextWindowTokens: null, modelDocsUrl: "https://docs.mistral.ai/inference", pricingUrl: "https://docs.mistral.ai/inference/pricing" },
  { id: "ministral-3-3b", name: "Ministral 3 3B", provider: "mistral", tier: "smallest", inputUsdPerMillion: 0.1, outputUsdPerMillion: 0.1, contextWindowTokens: null, modelDocsUrl: "https://docs.mistral.ai/inference", pricingUrl: "https://docs.mistral.ai/inference/pricing" },
  { id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", provider: "deepseek", tier: "flagship", inputUsdPerMillion: 1.32, outputUsdPerMillion: 3.96, contextWindowTokens: 1048576, pricingNote: "Peak rate; off-peak is 50% lower. Current public DeepSeek API exposes two model IDs; no separate mid-tier ID is published.", modelDocsUrl: "https://api-docs.deepseek.com/quick_start/pricing/", pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing/" },
  { id: "deepseek-flash", name: "DeepSeek V4.1 Flash", provider: "deepseek", tier: "smallest", inputUsdPerMillion: 0.3, outputUsdPerMillion: 1.2, contextWindowTokens: 1048576, pricingNote: "Peak rate; off-peak is 50% lower. This is the smallest current public API model.", modelDocsUrl: "https://api-docs.deepseek.com/api/list-models/", pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing/" },
  { id: "openai/gpt-oss-120b", name: "GPT OSS 120B (Groq)", provider: "groq", tier: "flagship", inputUsdPerMillion: 0.33, outputUsdPerMillion: 0.71, contextWindowTokens: 131072, modelDocsUrl: "https://console.groq.com/docs/models", pricingUrl: "https://console.groq.com/docs/models" },
  { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B Versatile (Groq)", provider: "groq", tier: "mid", inputUsdPerMillion: null, outputUsdPerMillion: null, contextWindowTokens: 131072, pricingNote: "Enterprise listing; contact sales for pricing.", modelDocsUrl: "https://console.groq.com/docs/models", pricingUrl: "https://console.groq.com/docs/models" },
  { id: "openai/gpt-oss-20b", name: "GPT OSS 20B (Groq)", provider: "groq", tier: "smallest", inputUsdPerMillion: 0.17, outputUsdPerMillion: 0.36, contextWindowTokens: 131072, modelDocsUrl: "https://console.groq.com/docs/models", pricingUrl: "https://console.groq.com/docs/models" },
] as const satisfies readonly ModelInfo[];

export const PROVIDER_LABELS: Record<ProviderId, string> = {
  openai: "OpenAI", anthropic: "Anthropic", gemini: "Google Gemini",
  mistral: "Mistral", deepseek: "DeepSeek", groq: "Groq-hosted open-weight",
};

export const MODEL_TIER_LABELS: Record<ModelTier, string> = {
  flagship: "Flagship", mid: "Mid-tier", smallest: "Smallest practical",
};

export function modelsForProvider(provider: ProviderId) {
  return MODEL_CATALOG.filter((model) => model.provider === provider);
}

export function findModel(provider: ProviderId, modelId: string) {
  return MODEL_CATALOG.find((model) => model.provider === provider && model.id === modelId);
}
