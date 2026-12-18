import { MODEL_CATALOG } from "@/lib/models/catalog";
import { TASK_TYPES, type QualityRequirement, type TaskType } from "@/lib/workloads/schema";
import { MODEL_PRICING } from "@/lib/pricing/catalog";

export type EvidenceQualityTier = "frontier" | "strong" | "efficient";
export interface ModelQualityAssessment { modelId: string; tier: EvidenceQualityTier; tasks: readonly TaskType[]; evidenceUrls: readonly string[]; rationale: string; tradeoff: string; }
const tasks = TASK_TYPES;
const taskCoverage: Record<string, readonly TaskType[]> = {
  "gpt-6.3-astra": TASK_TYPES,
  "gpt-6.2-sol": TASK_TYPES,
  "gpt-6.1-terra": ["chat", "classification_extraction", "summarisation", "rag_qa"],
  "gpt-6-luna": ["chat", "classification_extraction", "summarisation", "rag_qa"],
  "claude-opus-5-5": TASK_TYPES,
  "claude-sonnet-5-5": TASK_TYPES,
  "claude-haiku-5-5": ["chat", "classification_extraction", "summarisation", "rag_qa"],
  "gemini-4-carbon": TASK_TYPES,
  "gemini-4-neon": TASK_TYPES,
  "gemini-4-hydrogen": ["chat", "classification_extraction", "summarisation", "rag_qa"],
  "mistral-large-4": TASK_TYPES,
  "mistral-small-4": TASK_TYPES,
  "ministral-3-3b": ["classification_extraction", "summarisation", "chat"],
  "deepseek-v4-pro": TASK_TYPES,
  "deepseek-flash": TASK_TYPES,
  "openai/gpt-oss-120b": TASK_TYPES,
  "qwen/qwen3.8-27b": ["chat", "code_generation", "agentic_multi_step"],
  "openai/gpt-oss-20b": ["chat", "classification_extraction", "summarisation"],
};
const officialEvidence: Record<string, { tier: EvidenceQualityTier; url: string; rationale: string; tradeoff: string }> = {
  "gpt-6.3-astra": { tier: "frontier", url: "https://openai.com/index/introducing-gpt-6-3-astra/", rationale: "OpenAI reports its highest observed terminal-agent and code-migration results in the current family.", tradeoff: "Highest listed OpenAI price; vendor-reported benchmark results do not predict this workload." },
  "gpt-6.2-sol": { tier: "strong", url: "https://openai.com/index/introducing-gpt-6-2-astra-sol/", rationale: "OpenAI positions Sol for everyday work and reports FrontierCode results near its Astra tier at lower API cost.", tradeoff: "Less evidence for the hardest frontier workflows; benchmark harnesses differ." },
  "gpt-6.1-terra": { tier: "strong", url: "https://developers.openai.com/api/docs/models", rationale: "OpenAI positions Terra for efficient visual reasoning and precise computer use.", tradeoff: "No same-task public benchmark result was found for every listed task." },
  "gpt-6-luna": { tier: "efficient", url: "https://openai.com/index/introducing-gpt-6-sol-and-luna/", rationale: "OpenAI positions Luna for cost-sensitive high-volume workloads.", tradeoff: "Smaller, lower-cost model; validate output quality on a representative sample." },
  "claude-opus-5-5": { tier: "frontier", url: "https://www.anthropic.com/claude-opus-5-5", rationale: "Anthropic reports top-tier results on agentic coding and knowledge-work evaluations.", tradeoff: "High per-token cost; results use Anthropicâ€™s selected harnesses and effort settings." },
  "claude-sonnet-5-5": { tier: "strong", url: "https://www.anthropic.com/claude-sonnet-5-5", rationale: "Anthropic reports strong Terminal-Bench, FrontierCode, and knowledge-work results and positions Sonnet for scoped everyday work.", tradeoff: "Anthropic says Opus remains stronger for complex open-ended work." },
  "claude-haiku-5-5": { tier: "efficient", url: "https://www.anthropic.com/claude-haiku-5-5", rationale: "Anthropic targets high-volume classification, extraction, and routing and publishes task benchmarks.", tradeoff: "Lower absolute results on sustained agentic coding than Sonnet/Opus in published tables." },
  "gemini-4-carbon": { tier: "frontier", url: "https://deepmind.google/models/", rationale: "Google identifies Carbon as its most capable reasoning model; publishes coding, reasoning, agent and long-context evaluations.", tradeoff: "High standard rate; vendor benchmarks and harnesses are not a quality guarantee." },
  "gemini-4-neon": { tier: "strong", url: "https://deepmind.google/models/", rationale: "Google publishes strong reasoning, coding, knowledge-work and long-context results for Neon.", tradeoff: "Performance varies by task, effort setting and harness." },
  "gemini-4-hydrogen": { tier: "efficient", url: "https://aistudio.google.com/models/hydrogen", rationale: "Google positions Hydrogen for speed and efficiency and publishes agentic coding and everyday-work evaluations.", tradeoff: "Not presented as equivalent to Carbon on every task." },
  "mistral-large-4": { tier: "frontier", url: "https://mistral.ai/news/mistral-large-4/", rationale: "Mistral publishes coding-agent and automation benchmark results and calls Large 4 its most capable model.", tradeoff: "Vendor benchmarks and a public-preview harness may not transfer to your workload." },
  "mistral-small-4": { tier: "strong", url: "https://mistral.ai/news/mistral-small-4/", rationale: "Mistral describes Small 4 as a unified instruct, reasoning and agentic-coding model.", tradeoff: "No directly comparable results for all six task types were published." },
  "ministral-3-3b": { tier: "efficient", url: "https://docs.mistral.ai/models/ministral-3-3b", rationale: "Mistral describes 3B as a tiny efficient model for text and vision.", tradeoff: "Small capacity can constrain complex reasoning; run a task-specific evaluation." },
  "deepseek-v4-pro": { tier: "frontier", url: "https://api-docs.deepseek.com/updates/", rationale: "DeepSeek publishes V4 Pro agentic coding, reasoning and long-context claims and benchmark reports.", tradeoff: "Model routing/version status is changing; verify deployed model and billing before relying on this row." },
  "deepseek-flash": { tier: "strong", url: "https://api-docs.deepseek.com/updates/", rationale: "The current Flash update reports Terminal-Bench 4.1 and SWE-sweep results and describes improved agent performance.", tradeoff: "Provider-reported scores use specific harnesses; performance is not identical to Pro across every task." },
  "openai/gpt-oss-120b": { tier: "strong", url: "https://console.groq.com/docs/model/openai/gpt-oss-120b", rationale: "Groqâ€™s model card includes MMLU and SWE-Bench scores and tool-use/agent capability details.", tradeoff: "Open-weight benchmark results do not establish equivalence to proprietary frontier models." },
  "qwen/qwen3.8-27b": { tier: "strong", url: "https://console.groq.com/docs/model/qwen/qwen3.8-27b", rationale: "Groq’s preview model card reports GPQA Diamond, LiveCodeBench, SWE-bench Pro, and Terminal-Bench 2.1 results.", tradeoff: "Preview availability may change. Vendor-reported scores do not guarantee task success." },
  "openai/gpt-oss-20b": { tier: "efficient", url: "https://console.groq.com/docs/models", rationale: "Groq lists GPT-OSS 20B as a production open-weight model with 131K context and tool use.", tradeoff: "Lower parameter budget than 120B; validate task quality before routing production traffic." },
};

export const MODEL_QUALITY_ASSESSMENTS: readonly ModelQualityAssessment[] = MODEL_CATALOG.flatMap((model) => {
  const evidence = officialEvidence[model.id];
  if (!evidence) return [];
  return [{ modelId: model.id, tier: evidence.tier, tasks: taskCoverage[model.id] ?? tasks, evidenceUrls: [evidence.url, ...MODEL_PRICING[model.id].sourceUrls], rationale: evidence.rationale, tradeoff: evidence.tradeoff }];
});

export function assessmentForModel(modelId: string): ModelQualityAssessment | undefined { return MODEL_QUALITY_ASSESSMENTS.find((item) => item.modelId === modelId); }
export function isQualityEligible(tier: EvidenceQualityTier, requirement: QualityRequirement): boolean {
  if (requirement === "frontier_required") return tier === "frontier";
  if (requirement === "good_enough") return tier === "frontier" || tier === "strong";
  return true;
}
export function assessmentCoversTask(assessment: ModelQualityAssessment, taskType: TaskType): boolean { return assessment.tasks.includes(taskType); }
export function knownTaskTypes(): readonly TaskType[] { return tasks; }
