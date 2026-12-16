import { NextResponse } from "next/server";
import { PUBLIC_REPORT_TOKEN_PATTERN, loadPublicReport } from "@/services/reports/report-service";
import { createSupabaseReportStore } from "@/services/reports/supabase-report-store";


export async function GET(_request: Request, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  if (!PUBLIC_REPORT_TOKEN_PATTERN.test(token)) return NextResponse.json({ error: "Report not found." }, { status: 404 });
  const store = createSupabaseReportStore();
  const report = await loadPublicReport(token, (value) => store.findPublicReport(value));
  if (!report) return NextResponse.json({ error: "Report not found." }, { status: 404 });
  return NextResponse.json(report, { headers: { "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400", "X-Content-Type-Options": "nosniff" } });
}


