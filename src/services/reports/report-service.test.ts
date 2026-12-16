import { describe, expect, it } from "vitest";
import { loadPublicReport, submitLeadReport, type StoredLeadReport } from "@/services/reports/report-service";
import { leadDetailsSchema, reportSubmissionSchema } from "@/lib/reports/schema";
import type { CostWorkload } from "@/lib/pricing/engine";

const workloads: CostWorkload[] = [{ id: "private-id", label: "Jordan's personal assistant", provider: "openai", modelId: "gpt-6.3-astra", requestsPerMonth: 100, avgInputTokens: 1000, avgOutputTokens: 200, taskType: "chat", qualityRequirement: "frontier_required", repeatedPrefixPercent: 0, batchEligibleRequests: 0 }];
const lead = { email: "jordan.private@example.com", companyName: "Secret Acme", role: "CTO", monthlySpendBand: "1k_10k" as const, requestSalesCall: false, priceAlertOptIn: false };
const submission = { lead, workloads };
const token = "A".repeat(43);

describe("report and lead integration", () => {
  it("keeps email, company, role, and user workload labels out of public report JSON", async () => {
    let stored: StoredLeadReport | null = null;
    await submitLeadReport(submission, { publicBaseUrl: "https://tokenwise.example", ipHash: "a".repeat(64), tokenFactory: () => token, now: () => new Date("2026-12-16T00:00:00.000Z"), store: { saveLeadReport: async (value) => { stored = value; }, findPublicReport: async () => null }, mailer: { sendReport: async () => true } });
    expect(stored).not.toBeNull();
    const serialized = JSON.stringify(stored!.report);
    for (const privateValue of [lead.email, lead.companyName, lead.role, workloads[0].label, workloads[0].id]) expect(serialized).not.toContain(privateValue);
    expect(stored!.lead.email).toBe(lead.email);
    expect(stored!.report.workloads[0].name).toBe("Workload 1");
  });

  it("keeps the saved report and unique URL when Resend delivery fails", async () => {
    let saved = false; const order: string[] = [];
    const result = await submitLeadReport(submission, { publicBaseUrl: "https://tokenwise.example", ipHash: "b".repeat(64), tokenFactory: () => token, store: { saveLeadReport: async () => { saved = true; order.push("save"); }, findPublicReport: async () => null }, mailer: { sendReport: async () => { order.push("email"); throw new Error("Resend unavailable"); } } });
    expect(saved).toBe(true);
    expect(order).toEqual(["save", "email"]);
    expect(result.emailSent).toBe(false);
    expect(result.reportUrl).toBe(`https://tokenwise.example/r/${token}`);
  });

  it("validates required email and optional lead field limits server-side", () => {
    expect(leadDetailsSchema.safeParse(lead).success).toBe(true);
    expect(leadDetailsSchema.safeParse({ ...lead, email: "not-an-email" }).success).toBe(false);
    expect(leadDetailsSchema.safeParse({ ...lead, companyName: "x".repeat(121) }).success).toBe(false);
    expect(reportSubmissionSchema.safeParse({ ...submission, secret: "unexpected" }).success).toBe(false);
  });

  it("retrieves only a valid public report by its unguessable token", async () => {
    const created = await submitLeadReport(submission, { publicBaseUrl: "https://tokenwise.example", ipHash: "c".repeat(64), tokenFactory: () => token, store: { saveLeadReport: async () => undefined, findPublicReport: async () => null }, mailer: { sendReport: async () => true } });
    const loaded = await loadPublicReport(token, async () => ({ report_data: created.report }));
    expect(loaded?.workloads[0].currentModelId).toBe("gpt-6.3-astra");
    expect(JSON.stringify(loaded)).not.toContain(lead.email);
    await expect(loadPublicReport("short-token", async () => ({ report_data: created.report }))).resolves.toBeNull();
    await expect(loadPublicReport(token, async () => null)).resolves.toBeNull();
    await expect(loadPublicReport(token, async () => ({ report_data: { email: lead.email } }))).resolves.toBeNull();
  });
});
