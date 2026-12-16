import { z } from "zod";
import { findModel, PROVIDERS } from "@/lib/models/catalog";

export const TASK_TYPES = ["chat", "classification_extraction", "summarisation", "code_generation", "rag_qa", "agentic_multi_step"] as const;
export const QUALITY_REQUIREMENTS = ["frontier_required", "good_enough", "cheapest_that_works"] as const;
export type TaskType = (typeof TASK_TYPES)[number];
export type QualityRequirement = (typeof QUALITY_REQUIREMENTS)[number];
export const taskTypeSchema = z.enum(TASK_TYPES);
export const qualityRequirementSchema = z.enum(QUALITY_REQUIREMENTS);
export const providerSchema = z.enum(PROVIDERS);

export const MAX_MONTHLY_REQUESTS = 100_000_000;
export const MAX_AVERAGE_TOKENS = 1_000_000;
export const MAX_WORKLOAD_LINES = 50;

const commonShape = {
  id: z.string().min(1).max(80),
  label: z.string().trim().min(1).max(80),
  provider: providerSchema,
  modelId: z.string().min(1).max(100),
  requestsPerMonth: z.number().int().min(0).max(MAX_MONTHLY_REQUESTS).nullable(),
  avgInputTokens: z.number().int().min(0).max(MAX_AVERAGE_TOKENS).nullable(),
  avgOutputTokens: z.number().int().min(0).max(MAX_AVERAGE_TOKENS).nullable(),
  taskType: taskTypeSchema,
  qualityRequirement: qualityRequirementSchema,
  repeatedPrefixPercent: z.number().min(0).max(100).nullable(),
  batchEligibleRequests: z.number().int().min(0).max(MAX_MONTHLY_REQUESTS).nullable(),
};

function addWorkloadRules(value: z.infer<z.ZodObject<typeof commonShape>>, ctx: z.RefinementCtx) {
  if (!findModel(value.provider, value.modelId)) {
    ctx.addIssue({ code: "custom", path: ["modelId"], message: "Choose a model offered by the selected provider." });
  }
  if (value.requestsPerMonth !== null && value.batchEligibleRequests !== null && value.batchEligibleRequests > value.requestsPerMonth) {
    ctx.addIssue({ code: "custom", path: ["batchEligibleRequests"], message: "Batch-eligible requests cannot exceed monthly requests." });
  }
}

export const workloadDraftSchema = z.object(commonShape).strict().superRefine(addWorkloadRules);
export const workloadDraftListSchema = z.array(workloadDraftSchema).max(MAX_WORKLOAD_LINES);

export const workloadLineSchema = z.object({
  id: commonShape.id,
  label: commonShape.label,
  provider: commonShape.provider,
  modelId: commonShape.modelId,
  requestsPerMonth: z.number().int().min(1).max(MAX_MONTHLY_REQUESTS),
  avgInputTokens: z.number().int().min(0).max(MAX_AVERAGE_TOKENS),
  avgOutputTokens: z.number().int().min(0).max(MAX_AVERAGE_TOKENS),
  taskType: commonShape.taskType,
  qualityRequirement: commonShape.qualityRequirement,
  repeatedPrefixPercent: z.number().min(0).max(100),
  batchEligibleRequests: z.number().int().min(0).max(MAX_MONTHLY_REQUESTS),
}).strict().superRefine((value, ctx) => {
  addWorkloadRules(value, ctx);
  if (value.batchEligibleRequests > value.requestsPerMonth) {
    ctx.addIssue({ code: "custom", path: ["batchEligibleRequests"], message: "Batch-eligible requests cannot exceed monthly requests." });
  }
});

export const workloadLineListSchema = z.array(workloadLineSchema).min(1).max(MAX_WORKLOAD_LINES);
export type WorkloadDraft = z.infer<typeof workloadDraftSchema>;
export type WorkloadLine = z.infer<typeof workloadLineSchema>;
