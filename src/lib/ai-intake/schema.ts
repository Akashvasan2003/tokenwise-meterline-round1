import { z } from "zod";
import { findModel } from "@/lib/models/catalog";
import { MAX_AVERAGE_TOKENS, MAX_MONTHLY_REQUESTS, providerSchema, taskTypeSchema, qualityRequirementSchema } from "@/lib/workloads/schema";

const sourceSchema = z.enum(["explicit", "assumption", "missing"]);
type AnnotationSource = "explicit" | "assumption" | "missing";
type AnnotatedField<T> = { value: T | null; source: AnnotationSource; rationale: string };
function annotated<T>(valueSchema: z.ZodType<T>): z.ZodType<AnnotatedField<T>> {
  return z.object({ value: valueSchema.nullable(), source: sourceSchema, rationale: z.string().max(240) }).strict() as z.ZodType<AnnotatedField<T>>;
}

export const extractedWorkloadSchema = z.object({
  label: annotated(z.string().trim().min(1).max(80)),
  provider: annotated(providerSchema),
  modelId: annotated(z.string().min(1).max(100)),
  requestsPerMonth: annotated(z.number().int().min(1).max(MAX_MONTHLY_REQUESTS)),
  avgInputTokens: annotated(z.number().int().min(0).max(MAX_AVERAGE_TOKENS)),
  avgOutputTokens: annotated(z.number().int().min(0).max(MAX_AVERAGE_TOKENS)),
  taskType: annotated(taskTypeSchema),
  qualityRequirement: annotated(qualityRequirementSchema),
  repeatedPrefixPercent: annotated(z.number().min(0).max(100)),
  batchEligibleRequests: annotated(z.number().int().min(0).max(MAX_MONTHLY_REQUESTS)),
}).strict().superRefine((line, ctx) => {
  for (const [key, item] of Object.entries(line)) {
    const field = item as AnnotatedField<unknown>;
    if (field.value === null && field.source !== "missing") ctx.addIssue({ code: "custom", path: [key, "source"], message: "Null values must be marked missing." });
    if (field.value !== null && field.source === "missing") ctx.addIssue({ code: "custom", path: [key, "source"], message: "Present values cannot be marked missing." });
    if (field.source === "assumption" && field.rationale.trim().length === 0) ctx.addIssue({ code: "custom", path: [key, "rationale"], message: "Assumptions require a rationale." });
  }
  for (const [key, item] of Object.entries(line)) {
    const field = item as AnnotatedField<unknown>;
    if (field.value === null && field.source !== "missing") ctx.addIssue({ code: "custom", path: [key, "source"], message: "Null values must be marked missing." });
    if (field.value !== null && field.source === "missing") ctx.addIssue({ code: "custom", path: [key, "source"], message: "Present values cannot be marked missing." });
    if (field.source === "assumption" && field.rationale.trim().length === 0) ctx.addIssue({ code: "custom", path: [key, "rationale"], message: "Assumptions require a rationale." });
  }
  const provider = line.provider.value;
  const modelId = line.modelId.value;
  if ((provider === null) !== (modelId === null)) {
    ctx.addIssue({ code: "custom", path: [provider === null ? "provider" : "modelId", "value"], message: "Confirm both provider and model, or leave both missing." });
  }
  const model = provider && modelId ? findModel(provider, modelId) : undefined;
  if (provider && modelId && (!model || ("selectable" in model && model.selectable === false))) {
    ctx.addIssue({ code: "custom", path: ["modelId", "value"], message: "Model ID is not in the provider catalog." });
  }
  const monthly = line.requestsPerMonth.value;
  const batch = line.batchEligibleRequests.value;
  if (monthly !== null && batch !== null && batch > monthly) {
    ctx.addIssue({ code: "custom", path: ["batchEligibleRequests", "value"], message: "Batch-eligible requests exceed monthly requests." });
  }
});

export const extractionResponseSchema = z.object({
  lines: z.array(extractedWorkloadSchema).min(1).max(10),
  notes: z.array(z.string().trim().min(1).max(240)).max(10),
}).strict();

export type ExtractedWorkload = z.infer<typeof extractedWorkloadSchema>;
export type ExtractionResponse = z.infer<typeof extractionResponseSchema>;
export type ExtractedFieldName = keyof ExtractedWorkload;

export function parseGeminiCandidateText(text: string): ExtractionResponse {
  return extractionResponseSchema.parse(JSON.parse(text));
}
