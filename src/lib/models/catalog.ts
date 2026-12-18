export const PROVIDERS = ["openai", "anthropic", "gemini", "mistral", "deepseek", "groq"] as const;
export type ProviderId = (typeof PROVIDERS)[number];
export type ModelTier = "flagship" | "mid" | "smallest";
export interface ModelInfo {
  id: string;
  name: string;
  provider: ProviderId;
  tier: ModelTier;
  contextWindowTokens: number | null;
  modelDocsUrl: string;
  pricingUrl: string;
  status?: "preview" | "deprecated";
  selectable?: boolean;
}

/** Provider and model identity metadata. Versioned token prices live in the pricing catalog. */
export const MODEL_CATALOG = [
  { id: "gpt-6.3-astra", name: "GPT-6.3 Astra", provider: "openai", tier: "flagship", contextWindowTokens: null, modelDocsUrl: "https://platform.openai.com/docs/models", pricingUrl: "https://platform.openai.com/pricing" },
  { id: "gpt-6.2-sol", name: "GPT-6.2 Sol", provider: "openai", tier: "mid", contextWindowTokens: null, modelDocsUrl: "https://platform.openai.com/docs/models", pricingUrl: "https://platform.openai.com/pricing" },
  { id: "gpt-6.1-terra", name: "GPT-6.1 Terra", provider: "openai", tier: "mid", contextWindowTokens: 1050000, modelDocsUrl: "https://developers.openai.com/api/docs/models", pricingUrl: "https://platform.openai.com/pricing" },
  { id: "gpt-6-luna", name: "GPT-6 Luna", provider: "openai", tier: "smallest", contextWindowTokens: null, modelDocsUrl: "https://platform.openai.com/docs/models", pricingUrl: "https://platform.openai.com/pricing" },
  { id: "claude-opus-5-5", name: "Claude Opus 5.5", provider: "anthropic", tier: "flagship", contextWindowTokens: 1000000, modelDocsUrl: "https://platform.claude.com/docs/en/models/overview", pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing" },
  { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", provider: "anthropic", tier: "mid", contextWindowTokens: 1000000, modelDocsUrl: "https://platform.claude.com/docs/en/models/overview", pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing" },
  { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", provider: "anthropic", tier: "smallest", contextWindowTokens: 1000000, modelDocsUrl: "https://platform.claude.com/docs/en/models/overview", pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing" },
  { id: "gemini-4-carbon", name: "Gemini 4 Carbon", provider: "gemini", tier: "flagship", contextWindowTokens: 1000000, modelDocsUrl: "https://aistudio.google.com/docs/models", pricingUrl: "https://aistudio.google.com/docs/pricing#gemini-4-carbon" },
  { id: "gemini-4-neon", name: "Gemini 4 Neon", provider: "gemini", tier: "mid", contextWindowTokens: 1000000, modelDocsUrl: "https://aistudio.google.com/docs/models", pricingUrl: "https://aistudio.google.com/docs/pricing#gemini-4-neon" },
  { id: "gemini-4-hydrogen", name: "Gemini 4 Hydrogen", provider: "gemini", tier: "smallest", contextWindowTokens: 1000000, modelDocsUrl: "https://aistudio.google.com/docs/models", pricingUrl: "https://aistudio.google.com/docs/pricing#gemini-4-hydrogen" },
  { id: "mistral-large-4", name: "Mistral Large 4", provider: "mistral", tier: "flagship", contextWindowTokens: null, modelDocsUrl: "https://docs.mistral.ai/inference", pricingUrl: "https://docs.mistral.ai/inference/pricing" },
  { id: "mistral-small-4", name: "Mistral Small 4", provider: "mistral", tier: "mid", contextWindowTokens: null, modelDocsUrl: "https://docs.mistral.ai/inference", pricingUrl: "https://docs.mistral.ai/inference/pricing" },
  { id: "ministral-3-3b", name: "Ministral 3 3B", provider: "mistral", tier: "smallest", contextWindowTokens: null, modelDocsUrl: "https://docs.mistral.ai/inference", pricingUrl: "https://docs.mistral.ai/inference/pricing" },
  { id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", provider: "deepseek", tier: "flagship", contextWindowTokens: 1048576, modelDocsUrl: "https://api-docs.deepseek.com/quick_start/pricing/", pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing/" },
  { id: "deepseek-flash", name: "DeepSeek V4.1 Flash", provider: "deepseek", tier: "smallest", contextWindowTokens: 1048576, modelDocsUrl: "https://api-docs.deepseek.com/api/list-models/", pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing/" },
  { id: "openai/gpt-oss-120b", name: "GPT OSS 120B (Groq)", provider: "groq", tier: "flagship", contextWindowTokens: 131072, modelDocsUrl: "https://console.groq.com/docs/models", pricingUrl: "https://console.groq.com/docs/models" },
  { id: "qwen/qwen3.8-27b", name: "Qwen 3.8 27B (Groq preview)", provider: "groq", tier: "mid", contextWindowTokens: 131072, modelDocsUrl: "https://console.groq.com/docs/model/qwen/qwen3.8-27b", pricingUrl: "https://console.groq.com/docs/model/qwen/qwen3.8-27b", status: "preview" },
  { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B Versatile (Groq, deprecated)", provider: "groq", tier: "mid", contextWindowTokens: 131072, modelDocsUrl: "https://console.groq.com/docs/deprecations", pricingUrl: "https://console.groq.com/docs/models", status: "deprecated", selectable: false },
  { id: "openai/gpt-oss-20b", name: "GPT OSS 20B (Groq)", provider: "groq", tier: "smallest", contextWindowTokens: 131072, modelDocsUrl: "https://console.groq.com/docs/models", pricingUrl: "https://console.groq.com/docs/models" },
] as const satisfies readonly ModelInfo[];

export const PROVIDER_LABELS: Record<ProviderId, string> = {
  openai: "OpenAI", anthropic: "Anthropic", gemini: "Google Gemini",
  mistral: "Mistral", deepseek: "DeepSeek", groq: "Groq-hosted open-weight",
};

export const MODEL_TIER_LABELS: Record<ModelTier, string> = {
  flagship: "Flagship", mid: "Mid-tier", smallest: "Smallest practical",
};

export function modelsForProvider(provider: ProviderId) {
  return MODEL_CATALOG.filter((model) => model.provider === provider && (!("selectable" in model) || model.selectable !== false));
}

export function findModel(provider: ProviderId, modelId: string) {
  return MODEL_CATALOG.find((model) => model.provider === provider && model.id === modelId);
}
