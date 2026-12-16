import { z } from "zod";
import { workloadLineListSchema } from "@/lib/workloads/schema";

export const spendBandSchema = z.enum(["under_1k", "1k_10k", "10k_50k", "50k_250k", "250k_plus", "not_sure"]);
const optionalText = (max: number) => z.string().trim().max(max).optional().transform((value) => value || null);
export const leadDetailsSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  companyName: optionalText(120),
  role: optionalText(80),
  monthlySpendBand: spendBandSchema.nullable().optional().transform((value) => value ?? null),
  requestSalesCall: z.boolean(),
  priceAlertOptIn: z.boolean(),
}).strict();
export const reportSubmissionSchema = z.object({ lead: leadDetailsSchema, workloads: workloadLineListSchema }).strict();
export type LeadDetails = z.infer<typeof leadDetailsSchema>;
export type ReportSubmission = z.infer<typeof reportSubmissionSchema>;

const publicMoney = z.number().finite().min(-1_000_000_000).max(1_000_000_000).nullable();
const publicScenarioSchema = z.object({ name: z.string().min(1).max(80), monthlyCostUsd: publicMoney, savingsVsBaselineUsd: publicMoney, savingsPercentVsBaseline: publicMoney }).strict();
const publicCandidateSchema = z.object({ modelId: z.string().min(1).max(100), modelName: z.string().min(1).max(120), provider: z.string().min(1).max(80), monthlyCostUsd: publicMoney, inputUsdPerMillion: z.number().nonnegative(), outputUsdPerMillion: z.number().nonnegative(), qualityTier: z.enum(["frontier", "strong", "efficient"]), tradeoff: z.string().min(1).max(400) }).strict();
export const publicWorkloadSchema = z.object({
  name: z.string().min(1).max(30), taskType: z.string().min(1).max(60), qualityRequirement: z.string().min(1).max(60),
  requestCountPerMonth: z.number().int().nonnegative(), avgInputTokens: z.number().int().nonnegative(), avgOutputTokens: z.number().int().nonnegative(),
  currentProvider: z.string().min(1).max(80), currentModelId: z.string().min(1).max(100), currentModelName: z.string().min(1).max(120),
  currentMonthlyCostUsd: publicMoney, recommendedModelId: z.string().min(1).max(100).nullable(), recommendedModelName: z.string().min(1).max(120).nullable(), optimizedMonthlyCostUsd: publicMoney, monthlySavingsUsd: publicMoney, annualSavingsUsd: publicMoney, savingsPercent: publicMoney,
  reason: z.string().min(1).max(400), alternatives: z.array(publicCandidateSchema).max(3), scenarios: z.array(publicScenarioSchema).length(6),
}).strict();
export const publicReportSchema = z.object({
  schemaVersion: z.literal(1), pricingVersion: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), createdAt: z.string().datetime(), currency: z.literal("USD"),
  summary: z.object({ originalMonthlySpendUsd: publicMoney, optimizedMonthlySpendUsd: publicMoney, monthlySavingsUsd: publicMoney, annualSavingsUsd: publicMoney, savingsPercent: publicMoney }).strict(),
  contributions: z.object({ modelSelection: publicMoney, caching: publicMoney, batch: publicMoney, routing: publicMoney, committedCapacity: publicMoney }).strict(),
  assumptions: z.object({ easyRequestShare: z.number().min(0).max(1), easyRoutingIsAssumption: z.literal(true), committedCapacityDiscountPercent: z.number().min(0).max(100), cacheWritesAndRefreshesExcluded: z.literal(true), batchRequestsAreDisjointFromRoutedRequests: z.literal(true) }).strict(),
  workloads: z.array(publicWorkloadSchema).min(1).max(50),
}).strict();
export type PublicWorkload = z.infer<typeof publicWorkloadSchema>;
export type PublicReport = z.infer<typeof publicReportSchema>;
