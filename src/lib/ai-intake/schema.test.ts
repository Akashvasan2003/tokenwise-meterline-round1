import { describe, expect, it } from "vitest";
import { parseGeminiCandidateText } from "@/lib/ai-intake/schema";

const explicit = <T,>(value: T) => ({ value, source: "explicit", rationale: "" });
const missing = (rationale: string) => ({ value: null, source: "missing", rationale });
const validLine = {
  label: explicit("Support chat"),
  provider: explicit("openai"),
  modelId: explicit("gpt-6-luna"),
  requestsPerMonth: explicit(12000),
  avgInputTokens: explicit(850),
  avgOutputTokens: explicit(180),
  taskType: explicit("chat"),
  qualityRequirement: explicit("good_enough"),
  repeatedPrefixPercent: explicit(40),
  batchEligibleRequests: explicit(0),
};

describe("Gemini workload extraction output", () => {
  it("accepts a valid structured response", () => {
    const result = parseGeminiCandidateText(JSON.stringify({ lines: [validLine], notes: [] }));
    expect(result.lines[0].avgInputTokens.value).toBe(850);
    expect(result.lines[0].avgInputTokens.source).toBe("explicit");
  });

  it("accepts missing token counts only when marked for confirmation", () => {
    const line = { ...validLine, avgInputTokens: missing("Please confirm average input tokens.") };
    const result = parseGeminiCandidateText(JSON.stringify({ lines: [line], notes: [] }));
    expect(result.lines[0].avgInputTokens.value).toBeNull();
    expect(result.lines[0].avgInputTokens.source).toBe("missing");
  });

  it("rejects invalid JSON and markdown-wrapped JSON", () => {
    expect(() => parseGeminiCandidateText("not json")).toThrow();
    expect(() => parseGeminiCandidateText("```json\n{}\n```" )).toThrow();
  });

  it("rejects unknown providers, catalog mismatches, invalid counts, and extra fields", () => {
    const unknownProvider = { ...validLine, provider: explicit("unknown") };
    const wrongModel = { ...validLine, modelId: explicit("claude-haiku-5-5") };
    const deprecatedModel = { ...validLine, provider: explicit("groq"), modelId: explicit("llama-3.3-70b-versatile") };
    const negativeCount = { ...validLine, requestsPerMonth: explicit(-2) };
    const extraField = { ...validLine, inventedEstimate: explicit(123) };
    for (const line of [unknownProvider, wrongModel, deprecatedModel, negativeCount, extraField]) {
      expect(() => parseGeminiCandidateText(JSON.stringify({ lines: [line], notes: [] }))).toThrow();
    }
  });

  it("rejects token counts presented as explicit when left null", () => {
    const inconsistent = { ...validLine, avgOutputTokens: { value: null, source: "explicit", rationale: "" } };
    expect(() => parseGeminiCandidateText(JSON.stringify({ lines: [inconsistent], notes: [] }))).toThrow();
  });
});
