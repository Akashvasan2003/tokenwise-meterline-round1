import { z } from "zod";
import { findModel, PROVIDERS, type ProviderId } from "@/lib/models/catalog";
import { QUALITY_REQUIREMENTS, TASK_TYPES, type QualityRequirement, type TaskType } from "@/lib/workloads/schema";
import { MODEL_PRICING, PRICING_VERSION, ratesForInput, type ModelPricing } from "@/lib/pricing/catalog";
import { MODEL_QUALITY_ASSESSMENTS, assessmentForModel, assessmentCoversTask, isQualityEligible, type EvidenceQualityTier } from "@/lib/pricing/quality";

export const EASY_REQUEST_SHARE = 0.7;
export const COMMITTED_CAPACITY_DISCOUNT_PERCENT = 20;
const TOKENS_PER_MILLION = 1_000_000;

const engineWorkloadSchema = z.object({
  id: z.string().min(1).max(80), label: z.string().trim().min(1).max(80),
  provider: z.enum(PROVIDERS), modelId: z.string().min(1).max(100),
  requestsPerMonth: z.number().int().min(0).max(100_000_000),
  avgInputTokens: z.number().int().min(0).max(1_000_000), avgOutputTokens: z.number().int().min(0).max(1_000_000),
  taskType: z.enum(TASK_TYPES), qualityRequirement: z.enum(QUALITY_REQUIREMENTS),
  repeatedPrefixPercent: z.number().min(0).max(100), batchEligibleRequests: z.number().int().min(0).max(100_000_000),
}).strict().superRefine((line, ctx) => {
  if (!findModel(line.provider, line.modelId)) ctx.addIssue({ code: "custom", path: ["modelId"], message: "Model does not match the selected provider." });
  if (line.batchEligibleRequests > line.requestsPerMonth) ctx.addIssue({ code: "custom", path: ["batchEligibleRequests"], message: "Batch requests cannot exceed monthly requests." });
});
export type CostWorkload = z.infer<typeof engineWorkloadSchema>;
export type LeverStatus = "applied" | "not_applicable" | "unavailable";
export interface ScenarioCost { name: string; monthlyCostUsd: number | null; savingsVsBaselineUsd: number | null; savingsPercentVsBaseline: number | null; status: LeverStatus; note?: string; }
export interface LeverResult { status: LeverStatus; savingsUsd: number; note: string; }
export interface ModelCandidate { modelId: string; modelName: string; provider: ProviderId; standardMonthlyCostUsd: number; qualityTier: EvidenceQualityTier; inputUsdPerMillion: number; outputUsdPerMillion: number; tradeoff: string; evidenceUrls: readonly string[]; }
export interface CostAnalysisAssumptions { pricingVersion: string; currency: "USD"; unit: "USD per 1M tokens"; easyRequestShare: number; easyRoutingIsAssumption: true; committedCapacityDiscountPercent: number; warmCacheHits: true; cacheWritesAndRefreshesExcluded: true; cacheHitRateAssumed: true; batchRequestsAreDisjointFromRoutedRequests: true; }
export interface WorkloadCostResult {
  workloadId: string; workloadName: string; taskType: TaskType; qualityRequirement: QualityRequirement;
  originalModelId: string; recommendedBaseModel: ModelCandidate | null; routingModel: ModelCandidate | null; recommendations: readonly ModelCandidate[];
  originalCostUsd: number | null; optimizedCostUsd: number | null; annualSavingsUsd: number | null; savingsPercent: number | null;
  scenarios: { original: ScenarioCost; recommendedBase: ScenarioCost; caching: ScenarioCost; batch: ScenarioCost; routing: ScenarioCost; committedCapacity: ScenarioCost };
  levers: { baseModelSelection: LeverResult; caching: LeverResult; batch: LeverResult; routing: LeverResult; committedCapacity: LeverResult };
  assumptions: CostAnalysisAssumptions; unavailableReasons: readonly string[];
}
export interface CostEngineOptions { easyRequestShare?: number; committedCapacityDiscountPercent?: number; }

function roundUsd(value: number): number { return Math.round((value + Number.EPSILON) * 100_000_000) / 100_000_000; }
function safeCost(tokens: number, rate: number): number { return tokens * rate / TOKENS_PER_MILLION; }
function costAtStandard(modelId: string, inputTokens: number, outputTokens: number, requests: number): number | null {
  if (requests === 0 || (inputTokens === 0 && outputTokens === 0)) return 0;
  const rates = ratesForInput(modelId, inputTokens);
  if (!rates || rates.inputUsdPerMillion === null || rates.outputUsdPerMillion === null) return null;
  return safeCost(inputTokens * requests, rates.inputUsdPerMillion) + safeCost(outputTokens * requests, rates.outputUsdPerMillion);
}
function supportsCache(price: ModelPricing): boolean { return price.cachingSupported === true && price.standard.cachedInputUsdPerMillion !== null; }
function cacheEligibleTokens(modelId: string, inputTokens: number, percent: number): number {
  const price = MODEL_PRICING[modelId]; const rates = ratesForInput(modelId, inputTokens);
  if (!price || !rates || !supportsCache(price) || rates.cachedInputUsdPerMillion === null) return 0;
  const prefixTokens = inputTokens * percent / 100;
  const minimum = price.cacheMinimumPrefixTokens;
  return minimum !== null && prefixTokens >= minimum ? prefixTokens : 0;
}
function costWithCache(modelId: string, line: CostWorkload, requests: number, cacheEnabled: boolean): number | null {
  if (requests === 0 || (line.avgInputTokens === 0 && line.avgOutputTokens === 0)) return 0;
  const rates = ratesForInput(modelId, line.avgInputTokens);
  if (!rates || rates.inputUsdPerMillion === null || rates.outputUsdPerMillion === null) return null;
  const prefix = cacheEnabled ? cacheEligibleTokens(modelId, line.avgInputTokens, line.repeatedPrefixPercent) : 0;
  const uncached = line.avgInputTokens - prefix;
  const cachedRate = prefix > 0 ? rates.cachedInputUsdPerMillion : rates.inputUsdPerMillion;
  if (prefix > 0 && cachedRate === null) return null;
  return safeCost(prefix * requests, cachedRate ?? 0) + safeCost(uncached * requests, rates.inputUsdPerMillion) + safeCost(line.avgOutputTokens * requests, rates.outputUsdPerMillion);
}
function candidateCost(modelId: string, line: CostWorkload): number | null { return costAtStandard(modelId, line.avgInputTokens, line.avgOutputTokens, line.requestsPerMonth); }
function percentageSavings(baseline: number | null, next: number | null): number | null { return baseline === null || next === null || baseline === 0 ? null : roundUsd((baseline - next) / baseline * 100); }
function scenario(name: string, cost: number | null, baseline: number | null, status: LeverStatus, note?: string): ScenarioCost {
  return { name, monthlyCostUsd: cost === null ? null : roundUsd(cost), savingsVsBaselineUsd: baseline === null || cost === null ? null : roundUsd(baseline - cost), savingsPercentVsBaseline: percentageSavings(baseline, cost), status, ...(note ? { note } : {}) };
}
function stageDelta(before: number | null, after: number | null): number { return before === null || after === null ? 0 : roundUsd(before - after); }
function qualityCandidateIds(line: CostWorkload): string[] {
  return MODEL_QUALITY_ASSESSMENTS.filter((assessment) => assessmentCoversTask(assessment, line.taskType) && isQualityEligible(assessment.tier, line.qualityRequirement))
    .filter((assessment) => {
      const model = findModel(MODEL_PRICING[assessment.modelId]?.provider ?? line.provider, assessment.modelId);
      const rates = ratesForInput(assessment.modelId, line.avgInputTokens);
      return Boolean(model && rates?.inputUsdPerMillion !== null && rates?.outputUsdPerMillion !== null);
    }).map((assessment) => assessment.modelId);
}
function candidateFor(modelId: string, line: CostWorkload): ModelCandidate | null {
  const model = findModel(MODEL_PRICING[modelId]?.provider ?? line.provider, modelId); const price = MODEL_PRICING[modelId]; const assessment = assessmentForModel(modelId); const rates = ratesForInput(modelId, line.avgInputTokens);
  if (!model || !price || !assessment || !rates || rates.inputUsdPerMillion === null || rates.outputUsdPerMillion === null) return null;
  const cost = candidateCost(modelId, line); if (cost === null) return null;
  return { modelId, modelName: model.name, provider: model.provider, standardMonthlyCostUsd: roundUsd(cost), qualityTier: assessment.tier, inputUsdPerMillion: rates.inputUsdPerMillion, outputUsdPerMillion: rates.outputUsdPerMillion, tradeoff: assessment.tradeoff, evidenceUrls: assessment.evidenceUrls };
}
function getCandidates(line: CostWorkload): ModelCandidate[] { return qualityCandidateIds(line).map((id) => candidateFor(id, line)).filter((item): item is ModelCandidate => item !== null).sort((a, b) => a.standardMonthlyCostUsd - b.standardMonthlyCostUsd || a.modelId.localeCompare(b.modelId)); }
function routeCandidates(line: CostWorkload, base: ModelCandidate): ModelCandidate[] {
  const allowed = MODEL_QUALITY_ASSESSMENTS.filter((assessment) => assessmentCoversTask(assessment, line.taskType) && (line.qualityRequirement !== "frontier_required" || assessment.tier === "frontier"));
  return allowed.map((assessment) => candidateFor(assessment.modelId, line)).filter((candidate): candidate is ModelCandidate => candidate !== null && candidate.modelId !== base.modelId && candidate.standardMonthlyCostUsd < base.standardMonthlyCostUsd)
    .sort((a, b) => a.standardMonthlyCostUsd - b.standardMonthlyCostUsd || a.modelId.localeCompare(b.modelId));
}
function routeMixedCost(line: CostWorkload, baseModelId: string, routeModelId: string, requests: number, easyRequests: number): number | null {
  const hardCost = costWithCache(baseModelId, line, requests - easyRequests, true);
  const easyCost = costWithCache(routeModelId, line, easyRequests, true);
  return hardCost === null || easyCost === null ? null : hardCost + easyCost;
}

/** Pure deterministic calculator. No network, React, wall clock, or model calls. */
export function calculateWorkloadCost(input: CostWorkload, options: CostEngineOptions = {}): WorkloadCostResult {
  const line = engineWorkloadSchema.parse(input);
  const easyShare = options.easyRequestShare ?? EASY_REQUEST_SHARE;
  const commitmentPercent = options.committedCapacityDiscountPercent ?? COMMITTED_CAPACITY_DISCOUNT_PERCENT;
  if (!Number.isFinite(easyShare) || easyShare < 0 || easyShare > 1) throw new RangeError("easyRequestShare must be from 0 to 1.");
  if (!Number.isFinite(commitmentPercent) || commitmentPercent < 0 || commitmentPercent > 100) throw new RangeError("committedCapacityDiscountPercent must be from 0 to 100.");
  const currentPrice = MODEL_PRICING[line.modelId];
  const currentCost = costAtStandard(line.modelId, line.avgInputTokens, line.avgOutputTokens, line.requestsPerMonth);
  const candidates = getCandidates(line); const base = candidates[0] ?? null;
  const unavailableReasons: string[] = [];
  if (!currentPrice || currentCost === null) unavailableReasons.push(`Current model ${line.modelId} has no complete published input/output token price in the catalog.`);
  if (!base) unavailableReasons.push("No priced candidate with an evidence-linked task assessment matched the selected quality requirement.");
  const baseline = currentCost;
  const assumptions: CostAnalysisAssumptions = { pricingVersion: PRICING_VERSION, currency: "USD", unit: "USD per 1M tokens", easyRequestShare: easyShare, easyRoutingIsAssumption: true, committedCapacityDiscountPercent: commitmentPercent, warmCacheHits: true, cacheWritesAndRefreshesExcluded: true, cacheHitRateAssumed: true, batchRequestsAreDisjointFromRoutedRequests: true };
  if (!base) {
    const unavailableScenario = (name: string) => scenario(name, null, baseline, "unavailable", "No eligible priced base model.");
    return { workloadId: line.id, workloadName: line.label, taskType: line.taskType, qualityRequirement: line.qualityRequirement, originalModelId: line.modelId, recommendedBaseModel: null, routingModel: null, recommendations: [], originalCostUsd: baseline === null ? null : roundUsd(baseline), optimizedCostUsd: null, annualSavingsUsd: null, savingsPercent: null,
      scenarios: { original: scenario("Original workload", baseline, baseline, baseline === null ? "unavailable" : "applied"), recommendedBase: unavailableScenario("Recommended base"), caching: unavailableScenario("Caching"), batch: unavailableScenario("Batch"), routing: unavailableScenario("Routing"), committedCapacity: unavailableScenario("Committed capacity") },
      levers: { baseModelSelection: { status: "unavailable", savingsUsd: 0, note: "No evidence-backed priced base candidate." }, caching: { status: "unavailable", savingsUsd: 0, note: "No base-model estimate." }, batch: { status: "unavailable", savingsUsd: 0, note: "No base-model estimate." }, routing: { status: "unavailable", savingsUsd: 0, note: "No base-model estimate." }, committedCapacity: { status: "unavailable", savingsUsd: 0, note: "No base-model estimate." } }, assumptions, unavailableReasons };
  }
  const baseModelId = base.modelId; const baseMonthly = costAtStandard(baseModelId, line.avgInputTokens, line.avgOutputTokens, line.requestsPerMonth); const baseDelta = stageDelta(baseline, baseMonthly);
  const baseRates = ratesForInput(baseModelId, line.avgInputTokens)!; const basePrice = MODEL_PRICING[baseModelId];
  const batchCount = Math.min(line.batchEligibleRequests, line.requestsPerMonth); const nonBatchCount = line.requestsPerMonth - batchCount;
  const cacheWorks = supportsCache(basePrice) && cacheEligibleTokens(baseModelId, line.avgInputTokens, line.repeatedPrefixPercent) > 0;
  const cacheRequests = basePrice.batchCacheStacking === true ? line.requestsPerMonth : nonBatchCount;
  const prefixTokens = cacheWorks ? cacheEligibleTokens(baseModelId, line.avgInputTokens, line.repeatedPrefixPercent) : 0;
  const cachedCost = cacheWorks ? (() => { const cachedPart = costWithCache(baseModelId, line, cacheRequests, true); const batchPart = costAtStandard(baseModelId, line.avgInputTokens, line.avgOutputTokens, line.requestsPerMonth - cacheRequests); return cachedPart === null || batchPart === null ? null : cachedPart + batchPart; })() : baseMonthly;
  const cacheDelta = stageDelta(baseMonthly, cachedCost);
  const batchAvailable = basePrice.batchSupported === true && baseRates.batchInputUsdPerMillion !== null && baseRates.batchOutputUsdPerMillion !== null;
  let batchCost = cachedCost; let batchStatus: LeverStatus = batchCount === 0 ? "not_applicable" : batchAvailable ? "applied" : "unavailable";
  let batchNote = batchCount === 0 ? "No requests were marked batch-eligible." : "Provider batch pricing applies only to the batch cohort; cache discounts stack only where documented.";
  if (batchCount > 0 && batchAvailable && cachedCost !== null) {
    const batchUncachedInput = basePrice.batchCacheStacking === true ? line.avgInputTokens - prefixTokens : line.avgInputTokens;
    if (baseRates.inputUsdPerMillion === null) { batchCost = null; batchStatus = "unavailable"; }
    else {
      // Cached prefix tokens have already received their cache rate. Batch only prices the remaining input and generated output.
      const perRequestSaving = safeCost(batchUncachedInput, baseRates.inputUsdPerMillion - baseRates.batchInputUsdPerMillion!) + safeCost(line.avgOutputTokens, baseRates.outputUsdPerMillion! - baseRates.batchOutputUsdPerMillion!);
      batchCost = Math.max(0, cachedCost - perRequestSaving * batchCount);
    }
  } else if (batchCount > 0 && !batchAvailable) batchNote = basePrice.batchSupported === false ? "Provider does not publish a batch discount for this model." : "Batch pricing is unavailable in the catalog.";
  const batchDelta = stageDelta(cachedCost, batchCost);
  const route = routeCandidates(line, base)[0] ?? null; let routedCost = batchCost;
  let routingStatus: LeverStatus = route && nonBatchCount > 0 && batchCost !== null ? "applied" : "not_applicable";
  let routingNote = line.qualityRequirement === "frontier_required" ? "Frontier-only routing is enforced; no cheaper frontier candidate was found for the easy-request cohort." : "No cheaper task candidate was available.";
  let easyRequests = 0;
  if (route && nonBatchCount > 0 && batchCost !== null && cachedCost !== null) {
    easyRequests = Math.round(nonBatchCount * easyShare);
    const baseNonBatchCost = costWithCache(baseModelId, line, nonBatchCount, true);
    const routeNonBatchCost = routeMixedCost(line, baseModelId, route.modelId, nonBatchCount, easyRequests);
    if (baseNonBatchCost !== null && routeNonBatchCost !== null) {
      routedCost = batchCost - baseNonBatchCost + routeNonBatchCost; routingStatus = "applied";
      routingNote = `${Math.round(easyShare * 100)}% of remaining non-batch requests (${easyRequests} of ${nonBatchCount}) are assumed easy and routed to ${route.modelName}. This is a planning assumption, not measured traffic or quality equivalence.`;
    } else { routingStatus = "unavailable"; routingNote = "Routing candidate prices are incomplete."; }
  }
  const routingDelta = stageDelta(batchCost, routedCost); const finalCost = routedCost === null ? null : routedCost * (1 - commitmentPercent / 100); const commitmentDelta = stageDelta(routedCost, finalCost);
  if (baseline === null) unavailableReasons.push("Original-model cost comparison is unavailable because its published price is missing.");
  const cacheStatus: LeverStatus = basePrice.cachingSupported !== true || basePrice.cacheMinimumPrefixTokens === null || basePrice.standard.cachedInputUsdPerMillion === null ? "unavailable" : cacheWorks && cacheDelta !== 0 ? "applied" : "not_applicable";
  const cacheNote = cacheStatus === "unavailable" ? (basePrice.standard.cachedInputUsdPerMillion === null ? "Provider does not publish a cached-input rate for this model." : "A provider cache threshold is unavailable, so no cache savings are assumed.") : cacheWorks ? "Assumes every repeated-prefix token meets the provider threshold and yields a warm cache hit; cache writes and refreshes are excluded." : "Repeated prefix is zero or below the provider's documented cache threshold.";
  const makeStage = (name: string, cost: number | null, status: LeverStatus, note?: string) => scenario(name, cost, baseline, status, note);
  return {
    workloadId: line.id, workloadName: line.label, taskType: line.taskType, qualityRequirement: line.qualityRequirement, originalModelId: line.modelId,
    recommendedBaseModel: base, routingModel: route, recommendations: candidates.slice(0, 3), originalCostUsd: baseline === null ? null : roundUsd(baseline), optimizedCostUsd: finalCost === null ? null : roundUsd(finalCost), annualSavingsUsd: baseline === null || finalCost === null ? null : roundUsd((baseline - finalCost) * 12), savingsPercent: percentageSavings(baseline, finalCost),
    scenarios: { original: makeStage("Original workload", baseline, baseline === null ? "unavailable" : "applied"), recommendedBase: makeStage("Recommended base model", baseMonthly, baseMonthly === null ? "unavailable" : "applied", `Lowest-price candidate matching ${line.qualityRequirement}.`), caching: makeStage("Base + prompt caching", cachedCost, cacheStatus, cacheNote), batch: makeStage("Base + caching + batch", batchCost, batchStatus, batchNote), routing: makeStage("Base + caching + batch + routing", routedCost, routingStatus, routingNote), committedCapacity: makeStage("All levers + Meterline capacity", finalCost, finalCost === null ? "unavailable" : "applied", `Assumed ${commitmentPercent}% Meterline discount on remaining eligible spend.`) },
    levers: { baseModelSelection: { status: baseline === null || baseMonthly === null ? "unavailable" : "applied", savingsUsd: baseDelta, note: "Uses the lowest priced evidence-linked model that passes the selected quality filter." }, caching: { status: cacheStatus, savingsUsd: cacheDelta, note: cacheNote }, batch: { status: batchStatus, savingsUsd: batchDelta, note: batchNote }, routing: { status: routingStatus, savingsUsd: routingDelta, note: routingNote }, committedCapacity: { status: finalCost === null ? "unavailable" : "applied", savingsUsd: commitmentDelta, note: `Assumed ${commitmentPercent}% discount applied to all remaining eligible priced spend.` } },
    assumptions, unavailableReasons: [...new Set(unavailableReasons)],
  };
}
export function calculateWorkloadCosts(lines: readonly CostWorkload[], options?: CostEngineOptions): WorkloadCostResult[] { return lines.map((line) => calculateWorkloadCost(line, options)); }
export function costEngineInputSchema() { return engineWorkloadSchema; }
