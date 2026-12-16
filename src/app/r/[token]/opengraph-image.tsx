import { ImageResponse } from "next/og";
import { loadPublicReport } from "@/services/reports/report-service";
import { createSupabaseReportStore } from "@/services/reports/supabase-report-store";

export const alt = "TokenWise workload cost savings report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
type Props = { params: Promise<{ token: string }> };
const usd = (value: number | null) => value === null ? "Unavailable" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

export default async function OpenGraphImage({ params }: Props) {
  const { token } = await params;
  const report = await loadPublicReport(token, (value) => createSupabaseReportStore().findPublicReport(value));
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, color: "#f4f2ff", background: "linear-gradient(135deg,#11182a 0%,#0a0d18 70%,#17234a 100%)", fontFamily: "Arial" }}><div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, fontWeight: 700 }}><div style={{ width: 42, height: 42, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 12, background: "#9b8cff", color: "#171329" }}>T</div>TokenWise <span style={{ color: "#9ca6bd", fontSize: 20, fontWeight: 400 }}>LLM cost report</span></div><div style={{ display: "flex", flexDirection: "column", gap: 16 }}><div style={{ color: "#b9afff", fontSize: 22, letterSpacing: 3, textTransform: "uppercase" }}>Estimated monthly savings</div><div style={{ fontSize: 92, fontWeight: 700, letterSpacing: -4 }}>{usd(report?.summary.monthlySavingsUsd ?? null)}</div><div style={{ color: "#b6bfd1", fontSize: 26 }}>{report ? `${report.workloads.length} anonymized workloads · ${report.pricingVersion} pricing` : "Shareable cost analysis"}</div></div><div style={{ display: "flex", justifyContent: "space-between", color: "#818da5", fontSize: 19 }}><span>Deterministic model and pricing analysis</span><span>tokenwise</span></div></div>, size);
}
