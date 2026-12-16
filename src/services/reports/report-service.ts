import { randomBytes } from "node:crypto";
import { MODEL_CATALOG, PROVIDER_LABELS } from "@/lib/models/catalog";
import { PRICING_VERSION } from "@/lib/pricing/catalog";
import { calculateWorkloadCosts, type CostWorkload, type WorkloadCostResult } from "@/lib/pricing/engine";
import { publicReportSchema, reportSubmissionSchema, type LeadDetails, type PublicReport } from "@/lib/reports/schema";

export const PUBLIC_REPORT_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;
export interface StoredLeadReport { token: string; report: PublicReport; lead: LeadDetails; ipHash: string; }
export interface ReportStore { saveLeadReport(value: StoredLeadReport): Promise<void>; findPublicReport(token: string): Promise<unknown | null>; }
export interface ReportMailer { sendReport(email: string, url: string, savingsUsd: number | null): Promise<boolean>; sendSalesNotification?(lead: LeadDetails, url: string): Promise<void>; }
export interface SubmitReportOptions { store: ReportStore; mailer: ReportMailer; publicBaseUrl: string; ipHash: string; tokenFactory?: () => string; now?: () => Date; }

const modelName = (id: string) => MODEL_CATALOG.find((model) => model.id === id)?.name ?? id;
const publicMoney = (value: number | null) => value === null ? null : Math.round(value * 100_000_000) / 100_000_000;

function combine(values: (number | null)[]): number | null { return values.some((value) => value === null) ? null : publicMoney(values.reduce<number>((sum, value) => sum + (value ?? 0), 0)); }
function sentence(result: WorkloadCostResult): string {
  if (!result.recommendedBaseModel) return "No model with a published price matched the selected task and quality requirements.";
  if (result.recommendedBaseModel.modelId === result.originalModelId) return "The current model is already the lowest-priced published candidate in the selected quality tier.";
  return `Selected ${result.recommendedBaseModel.modelName} as the lowest-priced published candidate matching the selected task and quality tier.`;
}

export function buildPublicReport(workloads: readonly CostWorkload[], results: readonly WorkloadCostResult[], now = new Date()): PublicReport {
  if (workloads.length !== results.length || workloads.length === 0) throw new Error("Workload results do not match the submitted inputs.");
  const current = combine(results.map((result) => result.originalCostUsd));
  const optimized = combine(results.map((result) => result.optimizedCostUsd));
  const monthly = current === null || optimized === null ? null : publicMoney(current - optimized);
  const contributions = {
    modelSelection: combine(results.map((result) => result.levers.baseModelSelection.status === "unavailable" ? null : result.levers.baseModelSelection.savingsUsd)),
    caching: combine(results.map((result) => result.levers.caching.status === "unavailable" ? null : result.levers.caching.savingsUsd)),
    batch: combine(results.map((result) => result.levers.batch.status === "unavailable" ? null : result.levers.batch.savingsUsd)),
    routing: combine(results.map((result) => result.levers.routing.status === "unavailable" ? null : result.levers.routing.savingsUsd)),
    committedCapacity: combine(results.map((result) => result.levers.committedCapacity.status === "unavailable" ? null : result.levers.committedCapacity.savingsUsd)),
  };
  return publicReportSchema.parse({
    schemaVersion: 1, pricingVersion: PRICING_VERSION, createdAt: now.toISOString(), currency: "USD",
    summary: { originalMonthlySpendUsd: current, optimizedMonthlySpendUsd: optimized, monthlySavingsUsd: monthly, annualSavingsUsd: monthly === null ? null : publicMoney(monthly * 12), savingsPercent: current === null || current === 0 || monthly === null ? null : publicMoney(monthly / current * 100) },
    contributions,
    assumptions: { easyRequestShare: results[0].assumptions.easyRequestShare, easyRoutingIsAssumption: true, committedCapacityDiscountPercent: results[0].assumptions.committedCapacityDiscountPercent, cacheWritesAndRefreshesExcluded: true, batchRequestsAreDisjointFromRoutedRequests: true },
    // User-entered workload names can contain personal information, so public names are generated.
    workloads: workloads.map((line, index) => {
      const result = results[index];
      return {
        name: `Workload ${index + 1}`, taskType: result.taskType, qualityRequirement: result.qualityRequirement,
        requestCountPerMonth: line.requestsPerMonth, avgInputTokens: line.avgInputTokens, avgOutputTokens: line.avgOutputTokens,
        currentProvider: PROVIDER_LABELS[line.provider], currentModelId: line.modelId, currentModelName: modelName(line.modelId),
        currentMonthlyCostUsd: result.originalCostUsd, recommendedModelId: result.recommendedBaseModel?.modelId ?? null, recommendedModelName: result.recommendedBaseModel?.modelName ?? null,
        optimizedMonthlyCostUsd: result.optimizedCostUsd, monthlySavingsUsd: result.originalCostUsd === null || result.optimizedCostUsd === null ? null : publicMoney(result.originalCostUsd - result.optimizedCostUsd), annualSavingsUsd: result.annualSavingsUsd, savingsPercent: result.savingsPercent,
        reason: sentence(result), alternatives: result.recommendations.slice(0, 3).map((candidate) => ({ modelId: candidate.modelId, modelName: candidate.modelName, provider: PROVIDER_LABELS[candidate.provider], monthlyCostUsd: candidate.standardMonthlyCostUsd, inputUsdPerMillion: candidate.inputUsdPerMillion, outputUsdPerMillion: candidate.outputUsdPerMillion, qualityTier: candidate.qualityTier, tradeoff: candidate.tradeoff })),
        scenarios: Object.values(result.scenarios).map((stage) => ({ name: stage.name, monthlyCostUsd: stage.monthlyCostUsd, savingsVsBaselineUsd: stage.savingsVsBaselineUsd, savingsPercentVsBaseline: stage.savingsPercentVsBaseline })),
      };
    }),
  });
}

export async function submitLeadReport(input: unknown, options: SubmitReportOptions) {
  const submission = reportSubmissionSchema.parse(input);
  const workloads = submission.workloads as CostWorkload[];
  const results = calculateWorkloadCosts(workloads);
  const report = buildPublicReport(workloads, results, options.now?.() ?? new Date());
  const token = (options.tokenFactory ?? (() => randomBytes(32).toString("base64url")))();
  if (!PUBLIC_REPORT_TOKEN_PATTERN.test(token)) throw new Error("Report token generation failed.");
  const reportUrl = new URL(`/r/${token}`, options.publicBaseUrl).toString();
  await options.store.saveLeadReport({ token, report, lead: submission.lead, ipHash: options.ipHash });
  let emailSent = false;
  try { emailSent = await options.mailer.sendReport(submission.lead.email, reportUrl, report.summary.monthlySavingsUsd); } catch { emailSent = false; }
  if (submission.lead.requestSalesCall && options.mailer.sendSalesNotification) {
    try { await options.mailer.sendSalesNotification(submission.lead, reportUrl); } catch { /* The saved request and report remain available. */ }
  }
  return { reportUrl, emailSent, report };
}

export async function loadPublicReport(token: string, find: (token: string) => Promise<unknown | null>): Promise<PublicReport | null> {
  if (!PUBLIC_REPORT_TOKEN_PATTERN.test(token)) return null;
  try {
    const raw = await find(token);
    if (!raw || typeof raw !== "object" || !("report_data" in raw)) return null;
    const parsed = publicReportSchema.safeParse((raw as { report_data: unknown }).report_data);
    return parsed.success ? parsed.data : null;
  } catch { return null; }
}
