import { describe, expect, it } from "vitest";
import { calculateWorkloadCost, costEngineInputSchema, type CostWorkload } from "@/lib/pricing/engine";

const line = (overrides: Partial<CostWorkload> = {}): CostWorkload => ({
  id: "support", label: "Support", provider: "openai", modelId: "gpt-6.3-astra",
  requestsPerMonth: 2, avgInputTokens: 1_000, avgOutputTokens: 500,
  taskType: "chat", qualityRequirement: "frontier_required", repeatedPrefixPercent: 0,
  batchEligibleRequests: 0, ...overrides,
});

describe("deterministic cost engine", () => {
  it("calculates standard monthly input and output token arithmetic", () => {
    const result = calculateWorkloadCost(line());
    expect(result.originalCostUsd).toBe(0.056);
  });

  it("applies warm prompt caching only to the repeated input prefix", () => {
    const result = calculateWorkloadCost(line({ repeatedPrefixPercent: 50, requestsPerMonth: 10 }));
    expect(result.levers.caching.savingsUsd).toBeGreaterThan(0);
    expect(result.scenarios.caching.monthlyCostUsd).toBeLessThan(result.scenarios.recommendedBase.monthlyCostUsd!);
    expect(result.assumptions.cacheWritesAndRefreshesExcluded).toBe(true);
  });

  it("uses provider batch rates only for batch-eligible requests", () => {
    const result = calculateWorkloadCost(line({ requestsPerMonth: 10, batchEligibleRequests: 4 }));
    expect(result.levers.batch.status).toBe("applied");
    expect(result.levers.batch.savingsUsd).toBeGreaterThan(0);
  });

  it("does not apply a batch discount to input tokens already receiving a cache discount", () => {
    const result = calculateWorkloadCost(line({ provider: "mistral", modelId: "mistral-large-4", qualityRequirement: "frontier_required", requestsPerMonth: 10, repeatedPrefixPercent: 50, batchEligibleRequests: 10 }));
    expect(result.scenarios.caching.monthlyCostUsd).toBe(result.scenarios.recommendedBase.monthlyCostUsd);
    expect(result.scenarios.batch.monthlyCostUsd).toBeCloseTo(result.scenarios.recommendedBase.monthlyCostUsd! * 0.5, 7);
  });

  it("enforces frontier-only model eligibility and returns up to three priced candidates", () => {
    const result = calculateWorkloadCost(line());
    expect(result.recommendedBaseModel?.qualityTier).toBe("frontier");
    expect(result.recommendations.length).toBeLessThanOrEqual(3);
    expect(result.recommendations.every((candidate) => candidate.qualityTier === "frontier")).toBe(true);
  });

  it("accounts for each pipeline savings dollar once", () => {
    const result = calculateWorkloadCost(line({ requestsPerMonth: 100, avgInputTokens: 10_000, avgOutputTokens: 2_000, repeatedPrefixPercent: 40, batchEligibleRequests: 20 }));
    const leverSavings = Object.values(result.levers).reduce((sum, lever) => sum + lever.savingsUsd, 0);
    expect(leverSavings).toBeCloseTo(result.originalCostUsd! - result.optimizedCostUsd!, 7);
    expect(result.assumptions.batchRequestsAreDisjointFromRoutedRequests).toBe(true);
  });

  it("returns a stable zero cost for zero traffic", () => {
    const result = calculateWorkloadCost(line({ requestsPerMonth: 0, batchEligibleRequests: 0 }));
    expect(result.originalCostUsd).toBe(0);
    expect(result.optimizedCostUsd).toBe(0);
    expect(result.annualSavingsUsd).toBe(0);
    expect(result.savingsPercent).toBeNull();
  });

  it("rejects negative and fractional token counts", () => {
    expect(() => costEngineInputSchema().parse(line({ avgInputTokens: -1 }))).toThrow();
    expect(() => costEngineInputSchema().parse(line({ avgOutputTokens: 1.5 }))).toThrow();
  });

  it("keeps missing public prices unavailable rather than estimating them", () => {
    const result = calculateWorkloadCost(line({ provider: "groq", modelId: "llama-3.3-70b-versatile" }));
    expect(result.originalCostUsd).toBeNull();
    expect(result.unavailableReasons).toContain("Original-model cost comparison is unavailable because its published price is missing.");
  });

  it("uses published Groq Qwen preview pricing for documented task families", () => {
    const result = calculateWorkloadCost(line({ provider: "groq", modelId: "qwen/qwen3.8-27b", taskType: "code_generation", qualityRequirement: "good_enough" }));
    expect(result.originalCostUsd).toBe(0.0056);
  });

  it("does not permit an unrelated task model into recommendations", () => {
    const result = calculateWorkloadCost(line({ taskType: "agentic_multi_step", qualityRequirement: "cheapest_that_works" }));
    expect(result.recommendations.some((candidate) => candidate.modelId === "ministral-3-3b")).toBe(false);
  });
});
